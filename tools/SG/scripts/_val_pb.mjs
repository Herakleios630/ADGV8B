import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { validateScenario } from "./validate-scenario.mjs";

const scenarioJson = readFileSync(
  resolve(process.cwd(), "output/scenarios/playback-ui/playback-ui.step-backward.legal.json"),
  "utf-8"
);

const config = JSON.parse(
  readFileSync(resolve(process.cwd(), "config/project-config.json"), "utf-8")
);

const result = validateScenario(scenarioJson, [], config);

console.log(JSON.stringify(result, null, 2));
if (!result.passed) {
  console.error("VALIDATION FAILED");
  process.exit(1);
}
console.log("VALIDATION PASSED");
