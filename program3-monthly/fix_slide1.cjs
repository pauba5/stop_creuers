const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'templates');
const base64Data = fs.readFileSync(path.join(__dirname, '../../logo_base64.txt'), 'utf8').replace(/\n/g, '');
const logoSrc = 'data:image/png;base64,' + base64Data;

['slide1.html', 'slide2.html', 'slide3.html', 'slide4.html'].forEach(slide => {
    let file = path.join(templatesDir, slide);
    let html = fs.readFileSync(file, 'utf8');
    
    // Using regex to catch any src
    html = html.replace(/<img src="[^"]+" style="position: absolute; top: 3rem; right: 4rem; height: 70px;">/, 
                        `<img src="${logoSrc}" style="position: absolute; top: 4rem; right: 5rem; height: 100px;">`);
                        
    if (slide === 'slide1.html') {
        html = html.replace(/<h1 class="text-\[8rem\] font-bold mb-20 leading-none title-font">L'IMPACTE<br>DEL MES<\/h1>/, '');
    }
    
    fs.writeFileSync(file, html);
});
