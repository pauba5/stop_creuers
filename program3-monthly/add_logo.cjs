const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'templates');
const slides = ['slide1.html', 'slide2.html', 'slide3.html', 'slide4.html'];

slides.forEach(slide => {
    let file = path.join(templatesDir, slide);
    let html = fs.readFileSync(file, 'utf8');
    
    // Check if it already has the logo
    if (!html.includes('logo-04.png')) {
        // Insert logo right after body opens
        const logoHtml = `\n    <img src="https://www.stopcreuers.cat/img/logo/dark/logo-04.png" alt="Stop Creuers" style="position: absolute; top: 2rem; right: 2rem; height: 80px; z-index: 50;">`;
        html = html.replace('<body>', '<body>' + logoHtml);
        fs.writeFileSync(file, html);
    }
});
