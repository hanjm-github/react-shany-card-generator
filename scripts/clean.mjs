import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const generatedEntries = new Set([
  "dist",
  "storybook-static",
  "rendered-comparison.png",
  "storybook.err.log",
  "storybook.log"
]);

for (const entry of await readdir(root)) {
  if (generatedEntries.has(entry)) {
    try {
      await rm(join(root, entry), {
        force: true,
        recursive: true
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error.code === "EBUSY" || error.code === "EPERM")
      ) {
        console.warn(`Skipped locked generated file: ${entry}`);
        continue;
      }

      throw error;
    }
  }
}
