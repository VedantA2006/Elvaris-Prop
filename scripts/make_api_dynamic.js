const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('route.ts') || file.endsWith('route.js')) {
        results.push(file);
      }
    }
  });
  return results;
}

const apiDir = path.join(__dirname, '..', 'src', 'app', 'api');
const routes = walk(apiDir);

let modified = 0;
routes.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  if (!content.includes('export const dynamic')) {
    const newContent = `export const dynamic = 'force-dynamic'\n` + content;
    fs.writeFileSync(file, newContent);
    modified++;
  }
});

console.log(`Modified ${modified} files to force dynamic behavior.`);
