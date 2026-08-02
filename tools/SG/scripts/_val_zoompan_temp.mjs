import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, "..");

const config = JSON.parse(readFileSync(resolve(projectRoot, "config", "project-config.json"), "utf-8"));

const factDir = resolve(projectRoot, config.factDir);
const facts = [];

function loadFactsRecursive(dir) {
    if (!existsSync(dir)) return;
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        if (entry.isDirectory()) {
            loadFactsRecursive(fullPath);
        } else if (entry.isFile() && entry.name.endsWith(".json")) {
            try {
                const fact = JSON.parse(readFileSync(fullPath, "utf-8"));
                if (fact && fact.id) facts.push(fact);
            } catch (e) {}
        }
    }
}
loadFactsRecursive(factDir);

const scenarioPath = resolve(projectRoot, "output", "scenarios", "product-ui", "product.board-zoom-pan.legal.json");
const scenarioJson = readFileSync(scenarioPath, "utf-8");

const validateModulePath = pathToFileURL(resolve(projectRoot, "scripts", "validate-scenario.mjs")).href;
const { validateScenario } = await import(validateModulePath);
const result = validateScenario(scenarioJson, facts, config);

console.log(JSON.stringify({ passed: result.passed, errors: result.errors }, null, 2));
