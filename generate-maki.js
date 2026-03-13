const fs = require('fs');
const path = require('path');

const iconDir = path.join(__dirname, 'node_modules', '@mapbox/maki', 'icons');
const outputFile = path.join(__dirname, 'projects', 'onemaps-lib', 'src', 'lib', 'maki-icons.ts');

const files = fs.readdirSync(iconDir).filter(f => f.endsWith('.svg'));
let exportContent = "export const makiIcons: Record<string, string> = {\n";

files.forEach(file => {
  const name = path.basename(file, '.svg');
  const svgContent = fs.readFileSync(path.join(iconDir, file), 'utf8');
  
  // Clean up and base64 stringification
  const b64 = Buffer.from(svgContent.trim()).toString('base64');
  exportContent += `  '${name}': 'data:image/svg+xml;base64,${b64}',\n`;
});

exportContent += "};\n";

fs.writeFileSync(outputFile, exportContent, 'utf8');
console.log("Successfully generated maki-icons.ts");
