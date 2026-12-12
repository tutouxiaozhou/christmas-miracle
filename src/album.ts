export type Photo = { url: string; date: string; text: string };
export function album(write?: Photo[]): Promise<Photo[] | undefined> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("christmas-miracle", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("memories");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result,
        t = db.transaction("memories", write ? "readwrite" : "readonly");
      const store = t.objectStore("memories");
      const op = write ? store.put(write, "photos") : store.get("photos");
      t.oncomplete = () => {
        db.close();
        resolve(write || op.result);
      };
      t.onabort = () => {
        db.close();
        reject(t.error);
      };
    };
  });
}
