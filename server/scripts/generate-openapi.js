import specs from "../src/config/swagger.js";
import fs from "fs";
import YAML from "yamljs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

try {
  const yamlString = YAML.stringify(specs, 10, 2);
  const outputPath = path.resolve(__dirname, "../../openapi.yaml");
  fs.writeFileSync(outputPath, yamlString, "utf8");
  console.log(`Successfully generated openapi.yaml at ${outputPath}`);
} catch (err) {
  console.error("Error generating OpenAPI YAML:", err);
  process.exit(1);
}
