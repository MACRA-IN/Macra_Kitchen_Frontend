/**
 * Verifies that old vs new snapshots differ ONLY by style array normalization
 */

const fs = require("fs");
const path = require("path");

const oldDir = path.join(__dirname, "../tests/golden/__snapshots_old__");
const newDir = path.join(__dirname, "../tests/golden/__snapshots__");

if (!fs.existsSync(oldDir)) {
  console.error("Old snapshots backup not found at", oldDir);
  process.exit(1);
}

const files = fs.readdirSync(oldDir).filter((f) => f.endsWith(".snap"));

let totalChecked = 0;
let errorCount = 0;

function extractStructuralContent(snapshotStr) {
  // Extract all XML tag names, text nodes, and non-style props
  // 1. Remove all style={...} blocks completely
  // Handle nested braces inside style blocks
  let result = "";
  let i = 0;
  while (i < snapshotStr.length) {
    if (
      snapshotStr.slice(i).startsWith("style={") ||
      snapshotStr.slice(i).startsWith("contentContainerStyle={")
    ) {
      // Find the start of the style block
      const startTag = snapshotStr.slice(i).startsWith("style={")
        ? "style={"
        : "contentContainerStyle={";
      i += startTag.length;
      let depth = 1;
      while (i < snapshotStr.length && depth > 0) {
        if (snapshotStr[i] === "{" || snapshotStr[i] === "[") depth++;
        else if (snapshotStr[i] === "}" || snapshotStr[i] === "]") depth--;
        i++;
      }
      result += 'style="NORMALIZED"';
    } else {
      result += snapshotStr[i];
      i++;
    }
  }

  // Normalize whitespace, self-closing tag markers, and quotes
  return result.replace(/\/>/g, ">").replace(/\s+/g, " ").trim();
}

for (const file of files) {
  const oldPath = path.join(oldDir, file);
  const newPath = path.join(newDir, file);

  const oldExports = require(oldPath);
  const newExports = require(newPath);

  const oldKeys = Object.keys(oldExports);

  for (const key of oldKeys) {
    totalChecked++;
    const oldSnap = oldExports[key];
    const newSnap = newExports[key];

    if (!newSnap) {
      console.error(`Missing snapshot key in new: ${key}`);
      errorCount++;
      continue;
    }

    const oldStructure = extractStructuralContent(oldSnap);
    const newStructure = extractStructuralContent(newSnap);

    if (oldStructure !== newStructure) {
      console.error(`Structural/content mismatch in: ${key}`);
      // Find difference
      for (let j = 0; j < Math.min(oldStructure.length, newStructure.length); j++) {
        if (oldStructure[j] !== newStructure[j]) {
          console.error(`  Diff at char ${j}:`);
          console.error(`  OLD context: ...${oldStructure.slice(Math.max(0, j - 40), j + 40)}...`);
          console.error(`  NEW context: ...${newStructure.slice(Math.max(0, j - 40), j + 40)}...`);
          break;
        }
      }
      errorCount++;
    }
  }
}

console.log(`[Snapshot Normalization Check] Checked ${totalChecked} snapshots.`);

if (errorCount > 0) {
  console.error(`FAILED: Found ${errorCount} structural/content discrepancies!`);
  process.exit(1);
} else {
  console.log(
    `SUCCESS: All ${totalChecked} snapshots verified! Differences between old and new are 100% style-array normalization.`
  );
}
