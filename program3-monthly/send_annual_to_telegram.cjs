const fs = require('fs');
const path = require('path');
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
    const outputDir = path.join(__dirname, 'output');
    const buffers = [];
    
    const slides = [
        { file: 'annual_slide_1.png', name: 'Balanç Gener – Octubre' },
        { file: 'annual_slide_2.png', name: 'Mes a Mes' },
        { file: 'annual_slide_3.png', name: 'Top Navieres' },
        { file: 'annual_slide_4.png', name: 'Impacte Tòxic' }
    ];
    
    for (const s of slides) {
        const filePath = path.join(outputDir, s.file);
        if (!fs.existsSync(filePath)) {
            console.error(`Missing ${filePath}. Please run node render_annual_slides.cjs first.`);
            process.exit(1);
        }
        buffers.push({ buffer: fs.readFileSync(filePath), name: s.name });
    }
    
    console.log("Enviant les 4 diapositives del Resum Anual 2026 (Gener – Octubre) a Telegram...");
    
    const caption = `📊 *RESUM ANUAL: 2026 (GENER – OCTUBRE)*\n\nBalanç de l'impacte dels creuers al Port de Barcelona entre gener i octubre del 2026 vs 2025:\n\n• *Creueristes:* 3.760.057 (+5,4% vs 2025)\n• *Escales:* 804 creuers (+4% vs 2025)\n• *Emissions de CO₂:* 206.423 T (+4% vs 2025, ~44.875 cotxes/any)\n\n#StopCreuers #Barcelona #ResumAnual`;
    
    await bot.telegram.sendMediaGroup(chatId, [
        { type: 'photo', media: { source: buffers[0].buffer }, caption: caption, parse_mode: 'Markdown' },
        { type: 'photo', media: { source: buffers[1].buffer } },
        { type: 'photo', media: { source: buffers[2].buffer } },
        { type: 'photo', media: { source: buffers[3].buffer } }
    ]);
    
    console.log("Resum Anual 2026 enviat correctament a Telegram!");
}

send().catch(console.error);
