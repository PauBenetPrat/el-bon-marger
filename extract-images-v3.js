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

// Split HTML by carousel sections
// Each carousel is marked with aria-label="Image carousel" or aria-label="Carrusel d'imatges"
const carouselSections = htmlContent.split(/aria-label="(?:Image carousel|Carrusel d'imatges)"/);
console.log(`Found ${carouselSections.length - 1} carousel sections`);

// For each carousel section (except the first which is before any carousel),
// look backwards in the HTML to find the barraca ID
const barracaImageMap = {};

for (let i = 1; i < carouselSections.length; i++) {
  const carouselContent = carouselSections[i];
  
  // Extract the first image URL from this carousel
  const imgMatch = carouselContent.match(imageUrlRegex);
  if (!imgMatch) continue;
  const imageUrl = imgMatch[1];
  
  // Find the barraca ID that precedes this carousel
  // Look in the section before this carousel
  const sectionBefore = carouselSections[i - 1];
  // Get the last 2000 chars before this carousel to find the ID
  const lastPart = sectionBefore.slice(-3000);
  
  // Search for patterns like:
  // >01M< or >01M - or spans that form the ID like >0</span>...>1</span>...>M</span>
  // Simpler: look for consecutive digits followed by M
  
  // Method 1: Direct ID match
  let idMatch = lastPart.match(/>(\d{1,2}M)[\s<]/);
  
  if (!idMatch) {
    // Method 2: ID in span format like >0</span>...>1</span>...>M</span>
    // Look for the pattern where digits and M are in separate spans
    const spanMatches = lastPart.match(/>(\d)<\/span>[^<]*<span[^>]*>(\d?)<\/span>[^<]*<span[^>]*>(M)<\/span>/g);
    if (spanMatches && spanMatches.length > 0) {
      // Take the last match (closest to the carousel)
      const lastSpanMatch = spanMatches[spanMatches.length - 1];
      const digits = lastSpanMatch.match(/>(\d)<\/span>[^<]*<span[^>]*>(\d?)<\/span>[^<]*<span[^>]*>(M)<\/span>/);
      if (digits) {
        const id = digits[1] + (digits[2] || '') + digits[3];
        idMatch = [null, id];
      }
    }
  }
  
  if (idMatch) {
    const id = idMatch[1];
    // Normalize ID format (add leading zero if needed)
    const normalizedId = id.length === 2 ? '0' + id : id;
    
    if (!barracaImageMap[normalizedId]) {
      barracaImageMap[normalizedId] = imageUrl;
    }
  }
}

console.log(`Mapped ${Object.keys(barracaImageMap).length} barraca IDs to images`);

// Update the JSON
let updatedCount = 0;
let notFoundCount = 0;

barraquesJson.forEach(barraca => {
  const id = barraca.id;
  if (barracaImageMap[id]) {
    barraca.imageUrl = barracaImageMap[id];
    updatedCount++;
  } else {
    console.log(`⚠️  ${id} - ${barraca.name}: no image found`);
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
console.log(`   - Imatges afegides: ${updatedCount}`);
console.log(`   - No trobades: ${notFoundCount}`);
