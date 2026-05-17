const fs = require('fs');
const path = require('path');

const map = {
  '--bg-primary': '--surface-1',
  '--bg-secondary': '--surface-2',
  '--bg-card': '--surface-2',
  '--bg-card-hover': '--surface-3',
  '--text-primary': '--text-1',
  '--text-secondary': '--text-2',
  '--text-muted': '--text-3',
  '--border-subtle': '--line-1',
  '--border-active': '--line-2',
  '--neon-cyan': '--accent',
  '--neon-purple': '--accent',
  '--neon-pink': '--accent',
  '--neon-yellow': '--accent',
  '--neon-orange': '--accent',
  '--neon-green': '--accent',
  '--neon-red': '--accent',
  'display-font': 'text-display'
};

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.css')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./src');
files.forEach(file => {
  if (file.includes('index.css')) return;
  
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  for (const [key, value] of Object.entries(map)) {
    content = content.replace(new RegExp(key.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&'), 'g'), value);
  }
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
});
