const fs = require('fs');
const data = fs.readFileSync('C:/Users/samee/Desktop/Elvaris-Prop-main/bg-data.txt', 'utf-8');
const sizes = [5000, 10000, 25000, 50000, 100000, 200000];
console.log('--- Checking for specific price strings ---');
const regex = /\"price\":(\d+),\"originalPrice\":(\d+)?/g;
let match;
while ((match = regex.exec(data)) !== null) {
  console.log(match[0]);
}
// Try looking for known prices
const matches = data.match(/\$?(\d+)\s*(Refundable Fee|Fee)/ig);
if (matches) console.log(matches.slice(0, 20));
