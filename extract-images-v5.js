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

// Strategy: for each carousel, find the barraca name in the HTML section before it
// Then match by name to the JSON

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
  
  // Look for barraca name in the section before
  // Get last 5000 chars before this carousel
  const lastPart = beforeSection.slice(-5000);
  
  // Try to extract barraca name from heading
  // Pattern: Barraca [name] or Barraca del/de l'/etc [name]
  // Look for text after "Barraca" in the heading
  const nameMatch = lastPart.match(/Barraca\s+([^<]{3,50}?)(?:<\/span>|<\/h1>)/);
  
  if (nameMatch) {
    const extractedName = 'Barraca ' + nameMatch[1].trim();
    
    // Find matching barraca in JSON by name (fuzzy match)
    const matched = barraquesJson.find(b => {
      // Exact match
      if (b.name === extractedName) return true;
      // Partial match (name contains key parts)
      const keyWords = extractedName.replace(/Barraca\s+/, '').split(/\s+/);
      return keyWords.every(word => b.name.includes(word));
    });
    
    if (matched) {
      barracaImageMap[matched.id] = imageUrl;
    } else {
      console.log(`⚠️  No match for: "${extractedName}"`);
    }
  }
}

console.log(`\nMapped ${Object.keys(barracaImageMap).length} barraques to images`);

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
