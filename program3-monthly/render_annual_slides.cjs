const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

async function render() {
    console.log("Rendering annual slides with Puppeteer...");
    const browser = await puppeteer.launch({ 
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1.5 });

    const outputDir = path.join(__dirname, 'output');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    const targets = [
        { file: 'preview_annual_slide1.html', out: 'annual_slide_1.png' },
        { file: 'preview_annual_slide2.html', out: 'annual_slide_2.png' },
        { file: 'preview_annual_slide3.html', out: 'annual_slide_3.png' },
        { file: 'preview_annual_slide4.html', out: 'annual_slide_4.png' },
    ];

    for (const t of targets) {
        const fileUrl = 'file://' + path.join(__dirname, t.file);
        await page.goto(fileUrl, { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 500));
        
        const element = await page.$('.slide-container');
        const outPath = path.join(outputDir, t.out);
        if (element) {
            await element.screenshot({ path: outPath, type: 'png' });
        } else {
            await page.screenshot({ path: outPath, type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1080 } });
        }
        console.log(`Saved ${t.out}`);
    }

    await browser.close();
    console.log("All annual slides rendered successfully into output/");
}

render().catch(err => {
    console.error("Error rendering annual slides:", err);
    process.exit(1);
});
