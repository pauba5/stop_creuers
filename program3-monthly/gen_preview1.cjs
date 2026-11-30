const fs = require('fs');
const path = require('path');

// Read the logo and embed it as base64
const logoPath = path.join(__dirname, 'templates/logo_black.png');
const logoData = fs.readFileSync(logoPath);
const base64 = logoData.toString('base64');
const logoSrc = `data:image/png;base64,${base64}`;

// Generate a simple standalone test HTML
const html = `<!DOCTYPE html>
<html>
<head>
<style>
  body { 
    width: 1080px; height: 1080px; 
    background: white; 
    position: relative; 
    margin: 0; padding: 80px; 
    box-sizing: border-box;
    font-family: sans-serif;
  }
  .logo { position: absolute; top: 40px; right: 40px; height: 80px; }
  .number { font-size: 180px; font-weight: bold; color: #dc3545; line-height: 1; }
  .label { font-size: 50px; font-weight: bold; text-transform: uppercase; margin-top: 10px; }
  .separator { border-left: 4px solid #ddd; margin: 0 60px; }
  .row { display: flex; align-items: center; margin-top: 80px; }
  .cell { text-align: center; }
  .black { color: #000; }
  .subtitle { font-size: 40px; color: #555; text-transform: uppercase; letter-spacing: 4px; font-weight: bold; margin-bottom: 0; }
  .percent { font-size: 180px; font-weight: bold; color: #dc3545; line-height: 1; margin-top: 60px; }
  .percent-label { font-size: 40px; font-weight: bold; text-transform: uppercase; color: #555; }
</style>
</head>
<body>
  <img class="logo" src="${logoSrc}" alt="Stop Creuers">
  <p class="subtitle">Resum Mensual • Agost 2026</p>
  <div class="row">
    <div class="cell">
      <div class="number">154.320</div>
      <div class="label">Creueristes</div>
    </div>
    <div class="separator" style="height:200px;"></div>
    <div class="cell">
      <div class="number black">42</div>
      <div class="label">Creuers</div>
    </div>
  </div>
  <div class="percent">+12.5%</div>
  <div class="percent-label">Creueristes aquest any respecte l'anterior</div>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, 'preview_slide1.html'), html);
console.log('Done! File written.');
