const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { Telegraf } = require('telegraf');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function send() {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    
    if (!token || !chatId) {
        console.error("Missing Telegram token or chatId in .env");
        process.exit(1);
    }
    
    const bot = new Telegraf(token);
    const buffers = [];
    const outputDir = path.join(__dirname, 'output');
    const allExist = [1, 2, 3, 4].every(i => fs.existsSync(path.join(outputDir, `slide_${i}.png`)));
    
    if (allExist) {
        console.log("Utilitzant les imatges ja generades a output/...");
        for (let i = 1; i <= 4; i++) {
            buffers.push(fs.readFileSync(path.join(outputDir, `slide_${i}.png`)));
        }
    } else {
        const browser = await puppeteer.launch({ 
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        await page.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 2 });
        
        for (let i = 1; i <= 4; i++) {
            const fileUrl = 'file://' + path.join(__dirname, `preview_slide${i}.html`);
            await page.goto(fileUrl, { waitUntil: 'networkidle0' });
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const element = await page.$('.slide-container');
            if (element) {
                 const buffer = await element.screenshot({ type: 'png' });
                 buffers.push(buffer);
            } else {
                 const buffer = await page.screenshot({ type: 'png', clip: {x: 0, y: 0, width: 1080, height: 1080} });
                 buffers.push(buffer);
            }
        }
        await browser.close();
    }
    
    console.log("Imatges generades. Enviant a Telegram...");
    
    const caption = `📊 *RESUM MENSUAL: OCTUBRE 2026*\n\nAquest és l'impacte dels creuers al Port de Barcelona. Aquí tens les xifres del tancament d'octubre.\n\n#StopCreuers #Barcelona`;
    
    await bot.telegram.sendMediaGroup(chatId, [
        { type: 'photo', media: { source: buffers[0] }, caption: caption, parse_mode: 'Markdown' },
        { type: 'photo', media: { source: buffers[1] } },
        { type: 'photo', media: { source: buffers[2] } },
        { type: 'photo', media: { source: buffers[3] } }
    ]);
    
    console.log("Enviat correctament al grup de Telegram.");
}

send().catch(console.error);
