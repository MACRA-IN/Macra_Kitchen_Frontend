const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const srcDir = path.join(rootDir, "src");

// Existing colors from src/theme/colors.js
const colorsFile = fs.readFileSync(path.join(srcDir, "theme/colors.js"), "utf8");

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

function normalizeColor(c) {
  let s = c.trim();
  // 3-digit hex to 6-digit uppercase
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    s = "#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  }
  if (/^#[0-9a-fA-F]{6}$/.test(s)) {
    return s.toUpperCase();
  }
  if (s.startsWith("rgb")) {
    return s.replace(/\s+/g, "").toLowerCase();
  }
  return s.toUpperCase();
}

const files = walk(srcDir);
const inventory = {};

for (const file of files) {
  const relPath = path.relative(rootDir, file).replace(/\\/g, "/");
  if (relPath.startsWith("src/theme/")) continue;

  const content = fs.readFileSync(file, "utf8");
  const hexRegex = /#(?:[0-9a-fA-F]{3,4}){1,2}\b/g;
  const rgbRegex = /rgba?\s*\([^)]+\)/g;

  let match;
  while ((match = hexRegex.exec(content)) !== null) {
    const norm = normalizeColor(match[0]);
    if (!inventory[norm]) {
      inventory[norm] = { rawVariants: new Set(), count: 0, files: new Set() };
    }
    inventory[norm].rawVariants.add(match[0]);
    inventory[norm].count++;
    inventory[norm].files.add(relPath);
  }

  while ((match = rgbRegex.exec(content)) !== null) {
    const norm = normalizeColor(match[0]);
    if (!inventory[norm]) {
      inventory[norm] = { rawVariants: new Set(), count: 0, files: new Set() };
    }
    inventory[norm].rawVariants.add(match[0]);
    inventory[norm].count++;
    inventory[norm].files.add(relPath);
  }
}

// Convert Sets to Arrays for JSON serialization
const result = {};
for (const [key, data] of Object.entries(inventory)) {
  result[key] = {
    canonical: key,
    rawVariants: Array.from(data.rawVariants),
    occurrences: data.count,
    files: Array.from(data.files),
  };
}

const outputPath = path.join(rootDir, "docs/refactor/COLOR_INVENTORY.json");
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), "utf8");
console.log(
  `[generate-color-inventory] Successfully inventoried ${Object.keys(result).length} distinct colors into docs/refactor/COLOR_INVENTORY.json`
);
