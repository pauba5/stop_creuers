import puppeteer from 'puppeteer';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function getBase64Logo() {
    try {
        const logoPath = join(__dirname, '..', '..', 'logo_base64.txt');
        const content = await fs.readFile(logoPath, 'utf8');
        return `data:image/png;base64,${content.trim()}`;
    } catch (e) {
        return '';
    }
}

async function renderDaily() {
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const base64Logo = await getBase64Logo();
    const dataAvui = "26/11/2026";
    const nivellAlerta = "ALTA";
    const bgColor = "#d32f2f"; // Vermell per alerta alta
    const textColor = "#ffffff";
    const logoFilter = "filter: brightness(0) invert(1);";
    const paxEstimats = 14250;
    const numVaixellsAvui = 4;

    const templateSemaforPath = join(__dirname, 'templates', 'template_semafor.html');
    let templateSemafor = await fs.readFile(templateSemaforPath, 'utf8');
    templateSemafor = templateSemafor
        .replace(/{{BG_COLOR}}/g, bgColor)
        .replace(/{{TEXT_COLOR}}/g, textColor)
        .replace('{{LOGO_FILTER}}', logoFilter)
        .replace('{{LOGO_SRC}}', base64Logo)
        .replace('{{DATA_AVUI}}', dataAvui)
        .replace('{{NIVELL_ALERTA}}', nivellAlerta)
        .replace('{{PAX_ESTIMATS}}', paxEstimats.toLocaleString())
        .replace('{{NUM_VAIXELLS}}', numVaixellsAvui);

    const page1 = await browser.newPage();
    await page1.setContent(templateSemafor, { waitUntil: 'load' });
    const bufferSemafor = await (await page1.$('#capture-area')).screenshot();

    const sampleVaixells = `
    <div class="ship-row">
        <div class="ship-name">MSC WORLD EUROPA</div>
        <div class="ship-terminal">Moll Adossat - Terminal A</div>
        <div class="ship-hours">07:00 - 18:00 (11h)</div>
        <div class="ship-pax">6.762 creueristes (Port Base)</div>
    </div>
    <div class="ship-row">
        <div class="ship-name">COSTA SMERALDA</div>
        <div class="ship-terminal">Moll Adossat - Terminal D</div>
        <div class="ship-hours">08:00 - 19:00 (11h)</div>
        <div class="ship-pax">5.224 creueristes (Port Base)</div>
    </div>
    <div class="ship-row">
        <div class="ship-name">AIDANOSTALGIA</div>
        <div class="ship-terminal">Moll Adossat - Terminal E</div>
        <div class="ship-hours">08:30 - 18:00 (9.5h)</div>
        <div class="ship-pax">2.264 creueristes (Trànsit)</div>
    </div>
    `;

    const templateDetallPath = join(__dirname, 'templates', 'template_detall.html');
    let templateDetall = await fs.readFile(templateDetallPath, 'utf8');
    templateDetall = templateDetall
        .replace(/{{BG_COLOR}}/g, '#1a1a1a')
        .replace(/{{TEXT_COLOR}}/g, '#ffffff')
        .replace('{{LOGO_FILTER}}', logoFilter)
        .replace('{{LOGO_SRC}}', base64Logo)
        .replace('{{DATA_AVUI}}', dataAvui)
        .replace('{{DENSE_CLASS}}', '')
        .replace('{{LLISTA_VAIXELLS_HTML}}', sampleVaixells);

    const page2 = await browser.newPage();
    await page2.setContent(templateDetall, { waitUntil: 'load' });
    const bufferDetall = await (await page2.$('#capture-area')).screenshot();

    await browser.close();

    const outDir = '/Users/pauba/.gemini/antigravity/scratch/stopcreuers-dashboard/frontend/editions/diaria/2026-11-26';
    await fs.writeFile(join(outDir, 'semafor.png'), bufferSemafor);
    await fs.writeFile(join(outDir, 'detall.png'), bufferDetall);
    console.log("Imatges d'Alerta Diària generades correctament a:", outDir);
}

renderDaily().catch(err => {
    console.error("Error generant preview diària:", err);
    process.exit(1);
});
