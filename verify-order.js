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

// Split by carousel markers
const carouselSplit = htmlContent.split(/class="mr3rhf"/);

// For each carousel, extract the first image AND look for the barraca name nearby
const carouselData = [];
for (let i = 1; i < carouselSplit.length; i++) {
  const section = carouselSplit[i];
  const imgMatch = section.match(/background-image: url\((https:\/\/sites\.google\.com\/sitesv-images-rt\/[^)]+w16383)\)/);
  
  // Look for the section BEFORE this carousel to find the barraca info
  const beforeSection = carouselSplit[i - 1];
  const lastPart = beforeSection.slice(-2000);
  
  // Extract barraca ID and name
  // Look for pattern like: >97</span>...>M-Barraca...>Vilalta 11</span>
  const idMatch = lastPart.match(/>(\d)<\/span>[^<]*<span[^>]*>(\d?)<\/span>[^<]*<span[^>]*>(M[^<]*)<\/span>/);
  const nameMatch = lastPart.match(/M[^<]*<\/span><span[^>]*>([^<]+)<\/span>/);
  
  carouselData.push({
    image: imgMatch ? imgMatch[1].substring(57, 90) : null,
    id: idMatch ? idMatch[1] + (idMatch[2] || '') + 'M' : '?',
    name: nameMatch ? nameMatch[1].trim() : '?'
  });
}

// Print first 10 and last 10
console.log('First 10 carousels:');
carouselData.slice(0, 10).forEach((c, i) => {
  console.log(`  ${i}: ${c.id} - ${c.name} [${c.image}]`);
});

console.log('\nLast 10 carousels:');
carouselData.slice(-10).forEach((c, i) => {
  const idx = carouselData.length - 10 + i;
  console.log(`  ${idx}: ${c.id} - ${c.name} [${c.image}]`);
});
