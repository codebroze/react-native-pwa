#!/usr/bin/env node

/**
 * Version Bump Script
 * Increments version numbers in version.js for content versioning
 */

const fs = require('fs');
const path = require('path');

const versionFilePath = path.join(__dirname, '..', 'src', 'config', 'version.js');
const bumpType = process.argv[2] || 'patch';

// Validate bump type
if (!['major', 'minor', 'patch'].includes(bumpType)) {
  console.error('Error: Invalid bump type. Use: major, minor, or patch');
  process.exit(1);
}

// Read version file
let versionFileContent = fs.readFileSync(versionFilePath, 'utf8');

// Extract current content version
const contentVersionMatch = versionFileContent.match(/CONTENT_VERSION:\s*'(\d+)\.(\d+)\.(\d+)'/);
if (!contentVersionMatch) {
  console.error('Error: Could not find CONTENT_VERSION in version.js');
  process.exit(1);
}

let [, major, minor, patch] = contentVersionMatch.map(Number);

// Bump version
switch (bumpType) {
  case 'major':
    major += 1;
    minor = 0;
    patch = 0;
    break;
  case 'minor':
    minor += 1;
    patch = 0;
    break;
  case 'patch':
    patch += 1;
    break;
}

const newVersion = `${major}.${minor}.${patch}`;

// Update version in file
versionFileContent = versionFileContent.replace(
  /CONTENT_VERSION:\s*'[\d.]+'/,
  `CONTENT_VERSION: '${newVersion}'`
);

// Update build timestamp
versionFileContent = versionFileContent.replace(
  /BUILD_TIMESTAMP:\s*new Date\(\)\.toISOString\(\)/,
  `BUILD_TIMESTAMP: new Date().toISOString()`
);

// Write updated file
fs.writeFileSync(versionFilePath, versionFileContent, 'utf8');

console.log(`✓ Version bumped: ${contentVersionMatch[0].match(/[\d.]+/)[0]} → ${newVersion}`);
console.log(`  Type: ${bumpType}`);
console.log(`  Updated: ${versionFilePath}`);
