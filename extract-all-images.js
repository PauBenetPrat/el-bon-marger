#!/usr/bin/env node

const fs = require('fs');

// Read the HTML file
const htmlContent = fs.readFileSync(
  '/Users/paubenetprat/.local/share/opencode/tool-output/tool_2236fb2f2001RqHXM59ySdAIhn',
  'utf8'
);

// Read the current JSON
const barraquesData = JSON.parse(
  fs.readFileSync('/Users/paubenetprat/git/el-bon-marger/barraques-sector3.json', 'utf8')
);
const barraquesJson = barraquesData.barraques;

// Extract all image URLs from carousels
// Pattern: background-image: url("...") in divs with class="nQBJnb"
const imageUrlRegex = /background-image:\s*url\("([^"]+)"\)/g;
const allImageUrls = [];
let match;

while ((match = imageUrlRegex.exec(htmlContent)) !== null) {
  allImageUrls.push(match[1]);
}

// Extract barraca IDs and their associated images
// Pattern: look for barraca ID patterns like "01M", "02M", etc. in headings
const barracaIdRegex = /(\d{2}M)[\s-]*Barraca/g;
const barracaIds = [];

while ((match = barracaIdRegex.exec(htmlContent)) !== null) {
  const id = match[1];
  // Skip duplicates (72M appears twice)
  if (!barracaIds.includes(id)) {
    barracaIds.push(id);
  }
}

// Create mapping of barraca ID to first image URL
// We need to find the image that appears AFTER each barraca ID
const barracaImageMap = {};

barracaIds.forEach((id, index) => {
  // Find position of this barraca ID in HTML
  const idPattern = new RegExp(`${id}[\\s-]*Barraca`);
  const idMatch = htmlContent.match(idPattern);
  
  if (idMatch) {
    const idPosition = htmlContent.indexOf(idMatch[0]);
    
    // Find the first image URL after this position
    const afterId = htmlContent.substring(idPosition);
    const firstImageMatch = afterId.match(imageUrlRegex);
    
    if (firstImageMatch) {
      const imageUrl = firstImageMatch[1];
      barracaImageMap[id] = imageUrl;
    }
  }
});

// Update the JSON with image URLs
let updatedCount = 0;
barraquesJson.forEach(barraca => {
  const id = barraca.id;
  if (barracaImageMap[id]) {
    barraca.imageUrl = barracaImageMap[id];
    updatedCount++;
  } else {
    console.log(`⚠️  No s'ha trobat imatge per a ${id} - ${barraca.name}`);
  }
});

// Write updated JSON
fs.writeFileSync(
  '/Users/paubenetprat/git/el-bon-marger/barraques-sector3.json',
  JSON.stringify(barraquesData, null, 2)
);

console.log(`\n✅ JSON actualitzat!`);
console.log(`   - Total barraques: ${barraquesJson.length}`);
console.log(`   - Imatges afegides: ${updatedCount}`);
console.log(`   - Imatges trobades al HTML: ${Object.keys(barracaImageMap).length}`);
