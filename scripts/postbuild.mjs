import { copyFile, mkdir, access } from "node:fs/promises";
import path from "node:path";

const projectRoot = process.cwd();
const sourcePath = path.join(projectRoot, "public", ".htaccess");
const destinationDir = path.join(projectRoot, "dist");
const destinationPath = path.join(destinationDir, ".htaccess");

try {
  await access(sourcePath);
  await mkdir(destinationDir, { recursive: true });
  await copyFile(sourcePath, destinationPath);
  console.log("Copied public/.htaccess to dist/.htaccess");
} catch {
  console.log("No public/.htaccess file found to copy.");
}
