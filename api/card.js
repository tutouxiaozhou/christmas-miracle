import { randomBytes } from "node:crypto";
import {
  mkdir,
  readFile,
  writeFile,
  rm,
  readdir,
  stat,
} from "node:fs/promises";
const dir = ".cards",
  day = 86400,
  ttl = 7 * day;
export default async function card(req, res) {
  const end = (status, obj) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(obj));
  };
  try {
    const url = process.env.UPSTASH_REDIS_REST_URL,
      token = process.env.UPSTASH_REDIS_REST_TOKEN;
    const redis = async (...args) => {
      let response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(args),
      });
      let data = await response.json();
      if (!response.ok || data.error) throw Error();
      return data.result;
    };
    const remote = url && token;
    if (!remote && process.env.VERCEL)
      return end(503, { error: "请配置 Redis" });
    const post = req.method === "POST";
    let id = post
      ? randomBytes(20).toString("hex")
      : new URL(req.url, "http://localhost").searchParams.get("id");
    if (!/^[a-f0-9]{40}$/.test(id) || (!post && req.method !== "GET"))
      return end(400, {});
    const path = dir + "/" + id,
      key = "xmas:" + id;
    if (!remote) {
      await mkdir(dir, { recursive: true, mode: 0o700 });
      for (const name of await readdir(dir)) {
        if (!/^[a-f0-9]{40}$/.test(name)) continue;
        const file = dir + "/" + name;
        if (Date.now() - (await stat(file)).mtimeMs > ttl * 1000)
          await rm(file, { force: true });
      }
    }
    if (post) {
      if (!req.headers["content-type"]?.startsWith("application/json"))
        return end(415, {});
      let body = req.body;
      if (!body) {
        let raw = "";
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 4050000) return end(413, {});
        }
        body = JSON.parse(raw);
      }
      const { payload } = body;
      if (
        typeof payload !== "string" ||
        payload.length > 4000000 ||
        !/^[a-zA-Z0-9+/=]+$/.test(payload)
      )
        return end(413, {});
      if (remote) await redis("SET", key, payload, "EX", ttl);
      else await writeFile(path, payload, { mode: 0o600 });
      return end(200, { id });
    }
    const payload = remote
      ? await redis("GET", key)
      : await readFile(path, "utf8");
    return payload ? end(200, { payload }) : end(404, {});
  } catch (e) {
    return end(e.code === "ENOENT" ? 404 : 500, {});
  }
}
