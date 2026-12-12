import tailwind from "@tailwindcss/vite";
import card from "./api/card.js";
function route(server: any) {
  server.middlewares.use("/api/card", card);
}
export default {
  server: {
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.cards/**"],
    },
  },
  plugins: [
    tailwind(),
    { name: "card", configureServer: route, configurePreviewServer: route },
  ],
};
