import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function getMockGranolaNote() {
  const filePath = path.join(
    __dirname,
    "../mocks/granolaNote.mock.json"
  );

  const fileContents = fs.readFileSync(filePath, "utf-8");

  return JSON.parse(fileContents);
}