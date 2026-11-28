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

console.log(`Processing ${barraquesJson.length} barraques...`);

// Extract all image URLs
const imageUrlRegex = /background-image: url\((https:\/\/sites\.google\.com\/sitesv-images-rt\/[^)]+w16383)\)/g;
const allImageUrls = [];
let match;

while ((match = imageUrlRegex.exec(htmlContent)) !== null) {
  allImageUrls.push(match[1]);
}

console.log(`Found ${allImageUrls.length} image URLs in HTML`);

// For each barraca, find its section in the HTML and extract the first image
const barracaImageMap = {};
let notFoundCount = 0;

barraquesJson.forEach((barraca, index) => {
  const id = barraca.id;
  const name = barraca.name;
  
  // Search for the barraca ID in the HTML (e.g., "01M" or "98M")
  // Look for patterns like ">01M<" or ">98M -"
  const idPattern = new RegExp(`>${id}[\\s<]`, 'g');
  const idMatches = [...htmlContent.matchAll(idPattern)];
  
  if (idMatches.length === 0) {
    console.log(`⚠️  No s'ha trobat l'ID ${id} al HTML`);
    notFoundCount++;
    return;
  }
  
  // Get the position of the first match
  const firstMatch = idMatches[0];
  const idPosition = firstMatch.index;
  
  // Find the first image URL after this position
  const afterId = htmlContent.substring(idPosition);
  const firstImageMatch = afterId.match(imageUrlRegex);
  
  if (firstImageMatch) {
    const imageUrl = firstImageMatch[1];
    barracaImageMap[id] = imageUrl;
    barraca.imageUrl = imageUrl;
    
    if (index < 5 || index === barraquesJson.length - 1) {
      console.log(`✓ ${id} - ${name}: imatge trobada`);
    }
  } else {
    console.log(`⚠️  No s'ha trobat imatge per a ${id} - ${name}`);
    notFoundCount++;
  }
});

// Write updated JSON
fs.writeFileSync(
  '/Users/paubenetprat/git/el-bon-marger/barraques-sector3.json',
  JSON.stringify(barraquesData, null, 2)
);

console.log(`\n✅ JSON actualitzat!`);
console.log(`   - Total barraques: ${barraquesJson.length}`);
console.log(`   - Imatges afegides: ${Object.keys(barracaImageMap).length}`);
console.log(`   - No trobades: ${notFoundCount}`);
