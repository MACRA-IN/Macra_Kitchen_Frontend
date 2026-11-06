const fs = require("fs");
const path = require("path");
const inventory = require("../docs/refactor/COLOR_INVENTORY.json");
const { COLORS } = require("../src/theme/colors");

// Reverse map: canonical color -> token name
const colorToTokens = {};
for (const [token, val] of Object.entries(COLORS)) {
  if (typeof val === "string") {
    let norm = val.trim();
    if (/^#[0-9a-fA-F]{3}$/.test(norm)) {
      norm = "#" + norm[1] + norm[1] + norm[2] + norm[2] + norm[3] + norm[3];
    }
    if (norm.startsWith("rgb")) {
      norm = norm.replace(/\s+/g, "").toLowerCase();
    } else {
      norm = norm.toUpperCase();
    }
    if (!colorToTokens[norm]) colorToTokens[norm] = [];
    colorToTokens[norm].push(token);
  }
}

const mapped = {};
const unmapped = [];

for (const [canonical, data] of Object.entries(inventory)) {
  if (colorToTokens[canonical]) {
    mapped[canonical] = {
      tokens: colorToTokens[canonical],
      occurrences: data.occurrences,
      files: data.files,
    };
  } else {
    unmapped.push({
      color: canonical,
      occurrences: data.occurrences,
      files: data.files,
    });
  }
}

console.log(`Mapped: ${Object.keys(mapped).length} / ${Object.keys(inventory).length}`);
console.log(`Unmapped colors needing exact tokens: ${unmapped.length}`);
console.log(JSON.stringify(unmapped, null, 2));
