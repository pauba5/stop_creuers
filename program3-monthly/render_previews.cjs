const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

async function render() {
    console.log("Rendering slides with Puppeteer...");
    const browser = await puppeteer.launch({ 
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1.5 });

    const outputDir = path.join(__dirname, 'output');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    for (let i = 1; i <= 4; i++) {
        const fileUrl = 'file://' + path.join(__dirname, `preview_slide${i}.html`);
        await page.goto(fileUrl, { waitUntil: 'networkidle0' });
        await new Promise(r => setTimeout(r, 400));
        
        const element = await page.$('.slide-container');
        const outPath = path.join(outputDir, `slide_${i}.png`);
        if (element) {
            await element.screenshot({ path: outPath, type: 'png' });
        } else {
            await page.screenshot({ path: outPath, type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1080 } });
        }
        console.log(`Saved slide_${i}.png`);
    }

    await browser.close();
    console.log("All slides rendered successfully into output/");
}

render().catch(err => {
    console.error("Error rendering slides:", err);
    process.exit(1);
});
