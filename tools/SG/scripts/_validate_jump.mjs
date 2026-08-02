import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { validateScenario } from "./validate-scenario.mjs";

const config = JSON.parse(readFileSync(resolve("config/project-config.json"), "utf-8"));

const files = [
  "output/scenarios/playback-ui/playback-ui.jump-to-turn.legal.json",
  "output/scenarios/playback-ui/playback-ui.jump-to-turn.error.json"
];

for (const file of files) {
  const json = readFileSync(resolve(file), "utf-8");
  const result = validateScenario(json, [], config);
  console.log(`\n=== ${file} ===`);
  console.log(`passed: ${result.passed}`);
  if (result.errors.length > 0) {
    for (const e of result.errors) {
      console.log(`  [${e.code}] ${e.message} (path: ${e.path})`);
    }
  } else {
    console.log("  No errors.");
  }
}
