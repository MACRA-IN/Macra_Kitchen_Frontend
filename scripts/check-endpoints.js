/**
 * Endpoint Contract Check Script
 * Validates that no backend endpoint paths or HTTP methods are altered or broken during refactor.
 */

const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const servicesDir = path.join(rootDir, "src", "services");
const baselineFile = path.join(rootDir, "docs", "refactor", "endpoints.baseline.json");

function extractEndpoints() {
  const files = fs
    .readdirSync(servicesDir)
    .filter((f) => f.endsWith(".js") && f !== "api-client.js");
  const endpoints = [];

  for (const f of files) {
    const content = fs.readFileSync(path.join(servicesDir, f), "utf8");

    // Pattern 1: apiClient("path", { method: "..." })
    const regex1 = /apiClient\s*\(\s*([`'"][^`'"]+[`'"])(?:,\s*(\{[\s\S]*?\}))?\s*\)/g;
    let match;
    while ((match = regex1.exec(content)) !== null) {
      const rawUrl = match[1].replace(/[`'"]/g, "");
      const options = match[2] || "";
      const methodMatch = options.match(/method:\s*['"]([A-Z]+)['"]/);
      const method = methodMatch ? methodMatch[1] : "GET";
      endpoints.push({ service: f, method, url: rawUrl });
    }

    // Pattern 2: api.get("path"), api.post("path"), etc.
    const regex2 = /(?:apiClient|api)\.(get|post|put|patch|delete)\s*\(\s*([`'"][^`'"]+[`'"])/g;
    while ((match = regex2.exec(content)) !== null) {
      endpoints.push({
        service: f,
        method: match[1].toUpperCase(),
        url: match[2].replace(/[`'"]/g, ""),
      });
    }
  }

  // Sort deterministically
  return endpoints.sort((a, b) =>
    `${a.service}:${a.method}:${a.url}`.localeCompare(`${b.service}:${b.method}:${b.url}`)
  );
}

const isGenerateMode = process.argv.includes("--generate");
const currentEndpoints = extractEndpoints();

if (!fs.existsSync(baselineFile) || isGenerateMode) {
  fs.mkdirSync(path.dirname(baselineFile), { recursive: true });
  fs.writeFileSync(baselineFile, JSON.stringify(currentEndpoints, null, 2), "utf8");
  console.log(
    `[check-endpoints] Baseline generated with ${currentEndpoints.length} endpoints at docs/refactor/endpoints.baseline.json`
  );
  process.exit(0);
}

const baselineEndpoints = JSON.parse(fs.readFileSync(baselineFile, "utf8"));

// Compare
const baselineSet = new Set(baselineEndpoints.map((e) => `${e.method} ${e.url}`));
const currentSet = new Set(currentEndpoints.map((e) => `${e.method} ${e.url}`));

const missing = [];
for (const b of baselineEndpoints) {
  const key = `${b.method} ${b.url}`;
  if (!currentSet.has(key)) {
    missing.push(`MISSING ENDPOINT: [${b.service}] ${b.method} ${b.url}`);
  }
}

const added = [];
for (const c of currentEndpoints) {
  const key = `${c.method} ${c.url}`;
  if (!baselineSet.has(key)) {
    added.push(`UNEXPECTED NEW ENDPOINT: [${c.service}] ${c.method} ${c.url}`);
  }
}

if (missing.length > 0 || added.length > 0) {
  console.error("[check-endpoints] ENDPOINT CONTRACT VIOLATION DETECTED!");
  if (missing.length > 0) {
    console.error("\nMissing baseline endpoints:");
    missing.forEach((m) => console.error(`  - ${m}`));
  }
  if (added.length > 0) {
    console.error("\nAdded endpoints not in baseline:");
    added.forEach((a) => console.error(`  - ${a}`));
  }
  process.exit(1);
}

console.log(
  `[check-endpoints] All ${currentEndpoints.length} service endpoint contracts verified against baseline.`
);
process.exit(0);
