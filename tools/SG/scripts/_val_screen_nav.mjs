import { readFileSync } from "node:fs";
import { validateScenario } from "./validate-scenario.mjs";

const scenarioJson = readFileSync("./output/scenarios/product-ui/product.screen-navigation-flow.legal.json", "utf-8");
const config = JSON.parse(readFileSync("./config/project-config.json", "utf-8"));

// Load the referenced fact
const fact = JSON.parse(readFileSync("./data/facts/facts-product/product.screens.navigation.json", "utf-8"));
const facts = [fact];

const { passed, errors } = validateScenario(scenarioJson, facts, config);

if (passed) {
  console.log("VALIDATION PASSED");
} else {
  console.log(`VALIDATION FAILED — ${errors.length} error(s):`);
  for (const e of errors) {
    console.log(`  [${e.code}] ${e.path}: ${e.message}`);
    if (e.details) console.log(`    details: ${e.details}`);
  }
}
