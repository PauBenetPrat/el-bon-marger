#!/usr/bin/env node

const fs = require('fs');

const htmlContent = fs.readFileSync(
  '/Users/paubenetprat/.local/share/opencode/tool-output/tool_2236fb2f2001RqHXM59ySdAIhn',
  'utf8'
);

const barraquesData = JSON.parse(
  fs.readFileSync('/Users/paubenetprat/git/el-bon-marger/barraques-sector3.json', 'utf8')
);
const barraquesJson = barraquesData.barraques;

console.log(`Processing ${barraquesJson.length} barraques...`);

const imageUrlRegex = /background-image: url\((https:\/\/sites\.google\.com\/sitesv-images-rt\/[^)]+w16383)\)/g;

// For each barraca, search for its name in the HTML and find the first image after it
let matchedCount = 0;
let notFoundCount = 0;

barraquesJson.forEach((barraca, index) => {
  const id = barraca.id;
  const name = barraca.name;
  
  // Extract the unique part of the name (after "Barraca ")
  const namePart = name.replace(/^Barraca\s+/, '').trim();
  
  // Search for this name in the HTML
  const nameRegex = new RegExp(namePart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const nameMatch = htmlContent.match(nameRegex);
  
  if (!nameMatch) {
    console.log(`⚠️  No s'ha trobat el nom "${namePart}" per a ${id}`);
    notFoundCount++;
    return;
  }
  
  // Find position of this name in HTML
  const namePosition = htmlContent.indexOf(nameMatch[0]);
  
  // Find the first image URL after this position (within 10000 chars)
  const afterName = htmlContent.substring(namePosition, namePosition + 10000);
  const imgMatch = afterName.match(imageUrlRegex);
  
  if (imgMatch) {
    barraca.imageUrl = imgMatch[1];
    matchedCount++;
    if (index < 3 || index >= barraquesJson.length - 2) {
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
console.log(`   - Imatges afegides: ${matchedCount}`);
console.log(`   - No trobades: ${notFoundCount}`);
