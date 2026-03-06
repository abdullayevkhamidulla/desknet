import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.join(__dirname, '../app/client');

const results = {
  totalFiles: 0,
  filesWithHardcodedStrings: [],
  summary: {},
};

function extractStrings(content) {
  const patterns = [
    // Match strings in JSX attributes
    /"([^"]{5,})"/g,
    /'([^']{5,})'/g,
    // Match template literals
    /`([^`]{5,})`/g,
  ];
  
  const strings = [];
  patterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const str = match[1];
      // Filter out common code patterns, URLs, imports, etc.
      if (
        !str.includes('import') &&
        !str.includes('export') &&
        !str.includes('from ') &&
        !str.includes('className') &&
        !str.includes('=>') &&
        !str.includes('http') &&
        !str.includes('t(') &&
        !str.includes('useLanguage') &&
        !str.match(/^[a-z]{3,}$/) && // Skip short variable names
        !str.match(/^\//) // Skip paths
      ) {
        strings.push(str);
      }
    }
  });
  
  return [...new Set(strings)];
}

function scanDirectory(dir, relativePath = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  entries.forEach(entry => {
    if (entry.name.startsWith('.')) return;
    
    const fullPath = path.join(dir, entry.name);
    const relPath = path.join(relativePath, entry.name);
    
    if (entry.isDirectory()) {
      scanDirectory(fullPath, relPath);
    } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) {
      results.totalFiles++;
      
      try {
        const content = fs.readFileSync(fullPath, 'utf8');
        const strings = extractStrings(content);
        
        if (strings.length > 0) {
          results.filesWithHardcodedStrings.push({
            file: relPath,
            stringCount: strings.length,
            samples: strings.slice(0, 5), // First 5 samples
            fullContent: content, // Store for detailed analysis
          });
          
          results.summary[relPath] = strings.length;
        }
      } catch (error) {
        console.error(`Error reading ${fullPath}:`, error.message);
      }
    }
  });
}

console.log('[v0] Starting audit of client portal hardcoded strings...\n');
scanDirectory(clientDir);

// Sort by file count
results.filesWithHardcodedStrings.sort((a, b) => b.stringCount - a.stringCount);

console.log(`[v0] Total files scanned: ${results.totalFiles}`);
console.log(`[v0] Files with hardcoded strings: ${results.filesWithHardcodedStrings.length}\n`);

console.log('[v0] Top 20 files with most hardcoded strings:');
results.filesWithHardcodedStrings.slice(0, 20).forEach((file, i) => {
  console.log(`${i + 1}. ${file.file} - ${file.stringCount} strings`);
});

console.log('\n[v0] Audit complete. See detailed report in console output above.');
