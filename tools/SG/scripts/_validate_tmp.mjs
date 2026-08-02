import { readFileSync } from "node:fs";
import { validateScenario } from "./validate-scenario.mjs";

const scenarioJson = readFileSync("./output/scenarios/playback-ui/playback-ui.play-pause-cycle.legal.json", "utf-8");
const config = JSON.parse(readFileSync("./config/project-config.json", "utf-8"));

const { passed, errors } = validateScenario(scenarioJson, [], config);

if (passed) {
  console.log("VALIDATION PASSED");
} else {
  console.log(`VALIDATION FAILED — ${errors.length} error(s):`);
  for (const e of errors) {
    console.log(`  [${e.code}] ${e.path}: ${e.message}`);
  }
}
