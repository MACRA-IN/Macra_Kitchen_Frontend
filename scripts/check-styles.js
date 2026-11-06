/**
 * Style & Code Hygiene Ratchet Script
 * Enforces that hardcoded colors, inline styles, and console calls never exceed baseline thresholds,
 * acting as a ratchet to prevent regressions during the refactor.
 */

const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const srcDir = path.join(rootDir, "src");

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(full));
    } else if (file.endsWith(".js") || file.endsWith(".jsx")) {
      results.push(full);
    }
  }
  return results;
}

function analyzeMetrics() {
  const files = walk(srcDir);
  let colorCount = 0;
  let inlineStyleCount = 0;
  let consoleCount = 0;

  const colorDetails = [];
  const inlineStyleDetails = [];
  const consoleDetails = [];

  for (const file of files) {
    const relPath = path.relative(rootDir, file).replace(/\\/g, "/");
    const content = fs.readFileSync(file, "utf8");

    // Console calls
    const consoleRegex = /console\.(log|warn|error|info|debug)\s*\(/g;
    let match;
    while ((match = consoleRegex.exec(content)) !== null) {
      consoleCount++;
      consoleDetails.push({ file: relPath, match: match[0] });
    }

    // Inline styles: style={{ ... }}
    const inlineRegex = /style\s*=\s*\{\s*\{/g;
    while ((match = inlineRegex.exec(content)) !== null) {
      inlineStyleCount++;
      inlineStyleDetails.push({ file: relPath });
    }

    // Hardcoded colors outside theme directory
    if (!relPath.startsWith("src/theme/")) {
      const hexRegex = /#(?:[0-9a-fA-F]{3,4}){1,2}\b/g;
      const rgbRegex = /rgba?\s*\([^)]+\)/g;

      while ((match = hexRegex.exec(content)) !== null) {
        colorCount++;
        colorDetails.push({ file: relPath, color: match[0] });
      }
      while ((match = rgbRegex.exec(content)) !== null) {
        colorCount++;
        colorDetails.push({ file: relPath, color: match[0] });
      }
    }
  }

  return {
    colorCount,
    inlineStyleCount,
    consoleCount,
    colorDetails,
    inlineStyleDetails,
    consoleDetails,
  };
}

// Baseline Ratchet Thresholds (from Phase 1 baseline audit)
const BASELINE = {
  maxColors: 277,
  maxInlineStyles: 64,
  maxConsoleCalls: 28,
};

const current = analyzeMetrics();

console.log("[check-styles] Current Hygiene Metrics:");
console.log(
  `  - Hardcoded colors outside theme: ${current.colorCount} (max allowed: ${BASELINE.maxColors})`
);
console.log(
  `  - Inline styles (style={{...}}):  ${current.inlineStyleCount} (max allowed: ${BASELINE.maxInlineStyles})`
);
console.log(
  `  - Console calls:                  ${current.consoleCount} (max allowed: ${BASELINE.maxConsoleCalls})`
);

let hasError = false;

if (current.colorCount > BASELINE.maxColors) {
  console.error(
    `[check-styles] ERROR: Hardcoded color count increased! Expected <= ${BASELINE.maxColors}, found ${current.colorCount}.`
  );
  hasError = true;
}

if (current.inlineStyleCount > BASELINE.maxInlineStyles) {
  console.error(
    `[check-styles] ERROR: Inline style count increased! Expected <= ${BASELINE.maxInlineStyles}, found ${current.inlineStyleCount}.`
  );
  hasError = true;
}

if (current.consoleCount > BASELINE.maxConsoleCalls) {
  console.error(
    `[check-styles] ERROR: Console call count increased! Expected <= ${BASELINE.maxConsoleCalls}, found ${current.consoleCount}.`
  );
  hasError = true;
}

if (hasError) {
  process.exit(1);
}

console.log("[check-styles] All style and hygiene metrics pass ratchet check.");
process.exit(0);
