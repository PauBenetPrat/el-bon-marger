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

// Split by carousel markers
const carouselSplit = htmlContent.split(/class="mr3rhf"/);
console.log(`Found ${carouselSplit.length - 1} carousel sections`);

const barracaImageMap = {};

for (let i = 1; i < carouselSplit.length; i++) {
  const carouselSection = carouselSplit[i];
  const beforeSection = carouselSplit[i - 1];
  
  // Extract first image from this carousel
  const imgMatch = carouselSection.match(/background-image: url\((https:\/\/sites\.google\.com\/sitesv-images-rt\/[^)]+w16383)\)/);
  if (!imgMatch) continue;
  const imageUrl = imgMatch[1];
  
  // Look for barraca ID in the section before (last 3000 chars)
  const lastPart = beforeSection.slice(-3000);
  
  // Search for ID pattern: >XXM< or >XXM - or >XXM-Barraca
  const idMatch = lastPart.match(/>(\d{1,2}M)[\s<]/);
  
  if (idMatch) {
    let id = idMatch[1];
    // Normalize: add leading zero if needed
    if (id.length === 2) id = '0' + id;
    
    if (!barracaImageMap[id]) {
      barracaImageMap[id] = imageUrl;
    }
  }
}

console.log(`Mapped ${Object.keys(barracaImageMap).length} barraca IDs to images`);

// Update JSON
let updatedCount = 0;
barraquesJson.forEach(barraca => {
  if (barracaImageMap[barraca.id]) {
    barraca.imageUrl = barracaImageMap[barraca.id];
    updatedCount++;
  }
});

// Write updated JSON
fs.writeFileSync(
  '/Users/paubenetprat/git/el-bon-marger/barraques-sector3.json',
  JSON.stringify(barraquesData, null, 2)
);

console.log(`\n✅ JSON actualitzat!`);
console.log(`   - Imatges afegides: ${updatedCount}`);
console.log(`   - Total barraques: ${barraquesJson.length}`);

// Show some examples
console.log(`\nExemples:`);
['01M', '50M', '99M'].forEach(id => {
  const b = barraquesJson.find(x => x.id === id);
  if (b) {
    console.log(`   ${id} - ${b.name}: ${b.imageUrl ? '✓' : '✗'}`);
  }
});
