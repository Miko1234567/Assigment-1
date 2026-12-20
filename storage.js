import fs from "node:fs/promises";
import path from "node:path";

export function createStorage(filePath) {
  const resolvedPath = path.resolve(filePath);
  let queue = Promise.resolve();

  async function ensureFile() {
    await fs.mkdir(path.dirname(resolvedPath), { recursive: true });
    try {
      await fs.access(resolvedPath);
    } catch {
      await fs.writeFile(resolvedPath, "[]\n", "utf8");
    }
  }

  async function readAll() {
    await ensureFile();
    const content = await fs.readFile(resolvedPath, "utf8");
    return JSON.parse(content);
  }

  // Runs one change at a time so two requests cannot overwrite each other.
  function modify(change) {
    const run = queue.then(async () => {
      const records = await readAll();
      const result = await change(records);
      await fs.writeFile(resolvedPath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
      return result;
    });
    queue = run.catch(() => {});
    return run;
  }

  return { readAll, modify };
}
