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

// Strategy: find all carousel sections in order, and match them to barraques by order
// Each carousel has background-image URLs; we want the first one

// Split by carousel markers
const carouselSplit = htmlContent.split(/class="mr3rhf"/);
console.log(`Found ${carouselSplit.length - 1} carousel markers`);

// For each carousel, extract the first image URL
const carouselImages = [];
for (let i = 1; i < carouselSplit.length; i++) {
  const section = carouselSplit[i];
  const imgMatch = section.match(/background-image: url\((https:\/\/sites\.google\.com\/sitesv-images-rt\/[^)]+w16383)\)/);
  if (imgMatch) {
    carouselImages.push(imgMatch[1]);
  } else {
    carouselImages.push(null);
  }
}

console.log(`Extracted ${carouselImages.filter(Boolean).length} carousel images`);
console.log(`Barraques count: ${barraquesJson.length}`);

// Match by order (assuming they're in the same order)
let matched = 0;
const minLen = Math.min(carouselImages.length, barraquesJson.length);

for (let i = 0; i < minLen; i++) {
  if (carouselImages[i]) {
    barraquesJson[i].imageUrl = carouselImages[i];
    matched++;
  }
}

// Write updated JSON
fs.writeFileSync(
  '/Users/paubenetprat/git/el-bon-marger/barraques-sector3.json',
  JSON.stringify(barraquesData, null, 2)
);

console.log(`\n✅ JSON actualitzat!`);
console.log(`   - Imatges afegides: ${matched}`);
console.log(`   - Primera barraca: ${barraquesJson[0]?.id} - ${barraquesJson[0]?.name}`);
console.log(`   - Última barraca: ${barraquesJson[99]?.id} - ${barraquesJson[99]?.name}`);
console.log(`   - Exemple imatge 01M: ${barraquesJson[0]?.imageUrl?.substring(0, 80)}...`);
