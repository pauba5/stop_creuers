import axios from 'axios';
import Papa from 'papaparse';
import { Telegraf } from 'telegraf';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import puppeteer from 'puppeteer';
import fs from 'fs/promises';
import { getCruiseCallsForDate, isFerry, isNonCruiseDock } from './extract_pdf.js';

// Carregar variables d'entorn
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
// CSVs oficials d'Open Data amb columna VAIXELLTIPUS (separa "Passatge" de "Transbordadors" i "Ro-Ro")
const FALLBACK_CSV_URLS = [
    "https://opendata.portdebarcelona.cat/dataset/342fe09b-017b-4019-a743-ee773f09befd/resource/72f0fc9e-b4b4-4a61-a0fb-e7b65b601b4d/download/arribadesavui.csv",
    "https://opendata.portdebarcelona.cat/dataset/342fe09b-017b-4019-a743-ee773f09befd/resource/4bf1ccd0-5132-4d54-81d4-1ab72d5542e9/download/sortidesavui.csv",
    "https://opendata.portdebarcelona.cat/dataset/21315800-f5c7-40b1-9154-716272108775/resource/d7a6cc76-0795-48a3-90ea-b5fa8e6ee599/download/arribadessetdies.csv"
];

// Format numèric català garantit (ex: 19.914) independent del locale de Docker/Linux
function formatNum(n) {
    return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Data actual a hora local de Barcelona (Europe/Madrid)
function getBarcelonaDateParts(targetDateOverride) {
    if (targetDateOverride && /^\d{2}\/\d{2}\/\d{4}$/.test(targetDateOverride)) {
        const [day, month, year] = targetDateOverride.split('/');
        return { day, month, year };
    }
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Madrid',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).formatToParts(new Date());
    const get = (type) => parts.find(p => p.type === type)?.value || '';
    return { day: get('day'), month: get('month'), year: get('year') };
}

// Carregar la base de dades de creuers
async function loadShipsDatabase() {
    const dbPath = join(__dirname, 'data', 'ships_db.json');
    try {
        const content = await fs.readFile(dbPath, 'utf8');
        return JSON.parse(content);
    } catch (e) {
        console.warn(`[SHIPS DB] No s'ha pogut carregar ships_db.json (${e.message}). S'utilitzaran valors per defecte.`);
        return {};
    }
}

// Estima la capacitat i els moviments segons Port Base vs Trànsit
function estimateShipCall(call, shipsDb) {
    const rawName = (call.vaixell || 'Desconegut').toUpperCase().trim();
    let shipData = shipsDb[rawName];

    // Cerca flexible segura (paraula completa, claus llargues primer) si el nom té petites variants OCR
    if (!shipData) {
        const sortedEntries = Object.entries(shipsDb).sort((a, b) => b[0].length - a[0].length);
        for (const [key, data] of sortedEntries) {
            if (key.length < 6) continue;
            const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const wordRe = new RegExp(`(^|\\s)${escaped}(\\s|$)`, 'i');
            if (wordRe.test(rawName)) {
                shipData = data;
                break;
            }
        }
    }

    const isCataloged = Boolean(shipData);
    if (!isCataloged) {
        console.warn(`⚠️ [SHIPS DB] Vaixell NO catalogat a ships_db.json: "${rawName}". S'aplica capacitat per defecte (3.000 pax).`);
    }

    const maxPax = shipData ? shipData.maxPax : 3000;
    const nominalPax = shipData ? shipData.nominalPax : Math.round(maxPax * 0.85);
    const company = shipData ? shipData.company : 'Altres / Desconeguda';
    const operativaHabitual = shipData ? shipData.operativaHabitual : 'transit';

    // Determinar Port Base vs Trànsit
    let isBase = false;
    let tipusOperacio = "Trànsit";

    let horesEstada = 0;
    if (call.arribadaHora && call.sortidaHora) {
        const [hA, mA] = call.arribadaHora.split(':').map(Number);
        const [hS, mS] = call.sortidaHora.split(':').map(Number);
        horesEstada = (hS + (mS || 0) / 60) - (hA + (mA || 0) / 60);
    }

    // 1. Pernoctació (arriba una data i surt una altra)
    if (call.arribadaData && call.sortidaData && call.arribadaData !== call.sortidaData) {
        isBase = true;
        tipusOperacio = "Port Base (Fa nit)";
    } 
    // 2. Estada llarga diürna (>= 11 hores de turnaround)
    else if (horesEstada >= 11) {
        isBase = true;
        tipusOperacio = "Port Base";
    } 
    // 3. Estada de >= 10 hores d'un vaixell que habitualment fa base
    else if (horesEstada >= 10 && operativaHabitual === 'base') {
        isBase = true;
        tipusOperacio = "Port Base";
    }

    // Metodologia oficial del Port de Barcelona:
    // Trànsit = 1x capacitat
    // Port Base (turnaround complet) = 2x capacitat (desembarcats + embarcats)
    const multiplier = isBase ? 2.0 : 1.0;
    const movimentsPax = Math.round(maxPax * multiplier);

    return {
        vaixell: rawName,
        company,
        moll: call.moll || 'Desconegut',
        arribada: call.arribadaData || '',
        sortida: call.sortidaData || '',
        arribadaHora: call.arribadaHora || '',
        sortidaHora: call.sortidaHora || '',
        horesEstada: Math.round(horesEstada * 10) / 10,
        tipusOperacio,
        isBase,
        isCataloged,
        multiplier,
        capacitat: maxPax,
        nominalPax,
        pax: movimentsPax
    };
}

// Llegir la imatge local com a base64
async function getBase64Logo() {
    try {
        const logoPath = join(__dirname, 'assets', 'logo.png');
        const logoBuffer = await fs.readFile(logoPath);
        return `data:image/png;base64,${logoBuffer.toString('base64')}`;
    } catch (e) {
        console.error("No s'ha trobat el logo local.", e.message);
        return "";
    }
}

async function run() {
    const { day, month, year } = getBarcelonaDateParts(process.env.TARGET_DATE);
    const dataAvuiSlash = `${day}/${month}/${year}`;
    const dataAvui = `${day}-${month}`;
    const avuiStr = `${year}-${month}-${day}`;
    const isDryRun = process.env.DRY_RUN === 'true';

    console.log(`===============================================`);
    console.log(`Buscant previsió de creuers per a avui: ${dataAvuiSlash}`);
    console.log(`===============================================`);

    const shipsDb = await loadShipsDatabase();
    let cruiseCalls = [];
    let pdfSucceeded = false;

    // FONT 1: PDF de previsions a 7 dies (Font més estable i actualitzada a diari)
    try {
        console.log(`[FONT 1] Intentant obtenir escales des del PDF de previsió...`);
        cruiseCalls = await getCruiseCallsForDate(dataAvuiSlash);
        pdfSucceeded = true;
    } catch (pdfErr) {
        console.warn(`[FONT 1] Ha fallat l'extracció del PDF (${pdfErr.message}). Provant FONT 2 (CSVs oficials Open Data)...`);
    }

    // FONT 2: Fallback NOMÉS si FONT 1 (PDF) ha fallat (mai quan el PDF s'ha llegit bé amb 0 creuers = Alerta Verda)
    if (!pdfSucceeded) {
        let fallbackOkCount = 0;
        const seenFallback = new Set();

        for (const csvUrl of FALLBACK_CSV_URLS) {
            try {
                console.log(`[FONT 2] Descarregant ${csvUrl.split('/').pop()}...`);
                const csvResp = await axios.get(csvUrl, { timeout: 30000 });
                const parsed = Papa.parse(csvResp.data, { header: true, skipEmptyLines: true, delimiter: ',' });
                fallbackOkCount++;

                for (const row of parsed.data) {
                    const vaixell = (row['VAIXELLNOM'] || '').trim();
                    const tipus = (row['VAIXELLTIPUS'] || '').trim();
                    const mollCodi = (row['MOLLCODI'] || '').trim();

                    // Només creuers oficials ("Passatge"), excloent "Transbordadors", "Ro-Ro", etc.
                    if (tipus !== 'Passatge') continue;
                    if (!vaixell || isFerry(vaixell) || isNonCruiseDock(mollCodi)) continue;

                    const etaDia = (row['ETADIA'] || '').trim(); // YYYY-MM-DD
                    const etdDia = (row['ETDDIA'] || '').trim(); // YYYY-MM-DD
                    if (!etaDia) continue;

                    const isAtPortToday = etdDia
                        ? (etaDia <= avuiStr && avuiStr <= etdDia)
                        : (etaDia === avuiStr);
                    if (!isAtPortToday) continue;

                    const escalaKey = `${(row['ESCALANUM'] || '').split('-')[0]}|${vaixell.toUpperCase()}`;
                    if (seenFallback.has(escalaKey)) continue;
                    seenFallback.add(escalaKey);

                    const toDDMM = (iso) => iso && iso.length >= 10 ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : iso;
                    cruiseCalls.push({
                        vaixell: vaixell.toUpperCase(),
                        moll: mollCodi || row['TERMINALNOM'] || 'Desconegut',
                        arribadaData: toDDMM(etaDia),
                        arribadaHora: (row['ETAHORA'] || '').trim(),
                        sortidaData: toDDMM(etdDia || etaDia),
                        sortidaHora: (row['ETDHORA'] || '').trim(),
                        origen: (row['PORTORIGENNOM'] || '').trim(),
                        desti: (row['PORTDESTINOM'] || '').trim()
                    });
                }
            } catch (csvErr) {
                console.warn(`[FONT 2] Error descarregant ${csvUrl.split('/').pop()}: ${csvErr.message}`);
            }
        }

        if (fallbackOkCount === 0) {
            throw new Error("No s'ha pogut obtenir la previsió ni del PDF (FONT 1) ni dels CSVs d'Open Data (FONT 2).");
        }
    }

    // Estimació de cada vaixell
    const escalesAvui = cruiseCalls.map(c => estimateShipCall(c, shipsDb));

    // Ordenar de més gran a més petit per moviments
    escalesAvui.sort((a, b) => b.pax - a.pax);

    const numVaixellsAvui = escalesAvui.length;
    const paxEstimats = escalesAvui.reduce((sum, v) => sum + v.pax, 0);
    const totalCapacitat = escalesAvui.reduce((sum, v) => sum + v.capacitat, 0);

    const vaixellsBase = escalesAvui.filter(v => v.isBase);
    const vaixellsTransit = escalesAvui.filter(v => !v.isBase);
    const movimentsBase = vaixellsBase.reduce((sum, v) => sum + v.pax, 0);
    const movimentsTransit = vaixellsTransit.reduce((sum, v) => sum + v.pax, 0);

    console.log(`\n--- RESUM DEL DIA (${dataAvui}) ---`);
    console.log(`Total creuers: ${numVaixellsAvui}`);
    console.log(`Capacitat màxima sumada: ${formatNum(totalCapacitat)} places`);
    console.log(`Moviments totals estimats: ${formatNum(paxEstimats)} creueristes`);
    console.log(`  • Port Base: ${vaixellsBase.length} vaixells (${formatNum(movimentsBase)} moviments, rotació x2)`);
    console.log(`  • Trànsit: ${vaixellsTransit.length} vaixells (${formatNum(movimentsTransit)} moviments, x1)`);

    // Configurar colors i semàfor (Estil brutalista Stop Creuers)
    let bgColor = "#10b981"; // Verd esmeralda (0 creuers)
    let textColor = "#ffffff";
    let nivellAlerta = "VERDA";
    let semaforIcon = "🟢";
    let logoFilter = "filter: brightness(0) invert(1);";

    if (paxEstimats > 0) {
        bgColor = "#fbbf24"; // Groc
        textColor = "#000000";
        nivellAlerta = "GROGA";
        semaforIcon = "🟡";
        logoFilter = "filter: none;";
    }
    if (paxEstimats > 8000) {
        bgColor = "#f97316"; // Taronja
        textColor = "#ffffff";
        nivellAlerta = "TARONJA";
        semaforIcon = "🟠";
        logoFilter = "filter: brightness(0) invert(1);";
    }
    if (paxEstimats > 15000) {
        bgColor = "#ef4444"; // Vermell
        textColor = "#ffffff";
        nivellAlerta = "VERMELLA";
        semaforIcon = "🔴";
        logoFilter = "filter: brightness(0) invert(1);";
    }
    if (paxEstimats > 50000) {
        bgColor = "#000000"; // Negre pur
        textColor = "#ffffff";
        nivellAlerta = "NEGRA";
        semaforIcon = "⚫";
        logoFilter = "filter: brightness(0) invert(1);";
    }

    // Preparar missatge de text per Telegram
    let missatge = `🛳 *Previsió Diària - Port de Barcelona*\n`;
    missatge += `Data: ${dataAvui}\n\n`;
    missatge += `📊 *Semàfor de Pressió*: ${semaforIcon} ALERTA ${nivellAlerta}\n`;
    missatge += `👥 *Moviments Estimats*: ${formatNum(paxEstimats)} creueristes\n`;
    missatge += `🛳 *Creuers previstos*: ${numVaixellsAvui}\n\n`;

    let llistaVaixellsHtml = "";
    const uncatalogedShips = escalesAvui.filter(v => !v.isCataloged).map(v => v.vaixell);

    if (numVaixellsAvui === 0) {
        missatge += `Cap creuer programat per a avui.\n`;
        llistaVaixellsHtml = `<div class="no-ships">Cap creuer programat per avui.</div>`;
    } else {
        missatge += `*Vaixells previstos avui:*\n`;
        for (const v of escalesAvui) {
            const isOvernight = v.arribada && v.sortida && v.arribada !== v.sortida;
            const tArribada = isOvernight && v.arribadaHora ? `${v.arribada} ${v.arribadaHora}` : (v.arribadaHora || v.arribada);
            const tSortida = isOvernight && v.sortidaHora ? `${v.sortida} ${v.sortidaHora}` : (v.sortidaHora || v.sortida);
            const tagClass = v.isBase ? 'tag-base' : 'tag-transit';

            llistaVaixellsHtml += `
                <div class="ship-card">
                    <div class="ship-name">${v.vaixell}</div>
                    <div class="ship-details" style="font-weight: 700; opacity: 1;">👥 ${formatNum(v.pax)} pax est. <span style="font-weight: 400; opacity: 0.8; font-size: 0.85em;">(Cap. ${formatNum(v.capacitat)})</span></div>
                    <div class="ship-details">${tArribada} a ${tSortida} | ${v.moll}</div>
                    <div class="ship-tag ${tagClass}">${v.tipusOperacio.toUpperCase()}</div>
                </div>
            `;

            missatge += `- *${v.vaixell}* (${formatNum(v.pax)} moviments | Cap. ${formatNum(v.capacitat)})\n  ${v.moll} | ${tArribada} a ${tSortida} -> _${v.tipusOperacio}_\n`;
        }

        missatge += `\n*Desglossament:*`;
        if (vaixellsBase.length > 0) {
            missatge += `\n• *Port Base*: ${vaixellsBase.length} vaixell${vaixellsBase.length > 1 ? 's' : ''} -> ${formatNum(movimentsBase)} moviments (rotació 2x)`;
        }
        if (vaixellsTransit.length > 0) {
            missatge += `\n• *Trànsit*: ${vaixellsTransit.length} vaixell${vaixellsTransit.length > 1 ? 's' : ''} -> ${formatNum(movimentsTransit)} moviments (1x)`;
        }
        if (uncatalogedShips.length > 0) {
            missatge += `\n\n⚠️ _Vaixells pendents de catalogar (estimació per defecte 3.000 pax): ${uncatalogedShips.join(', ')}_`;
        }
    }

    missatge += `\n\n_Nota metodològica: Davant la decisió del Port de retirar la xifra de passatgers dels documents públics, el càlcul s'estima a partir de la capacitat màxima de cada vaixell i la ràtio de rotació del Port (x2 en Port Base per embarcats + desembarcats)._\n`;
    missatge += `\n*FONT:* Port de Barcelona (Previsió a 7 dies)\n`;

    if (isDryRun) {
        console.log("\n=== DRY RUN: MISSATGE TELEGRAM ===");
        console.log(missatge);
        console.log("=== FI DRY RUN ===");
        return;
    }

    // Generació d'imatges amb Puppeteer
    console.log("Iniciant Puppeteer per renderitzar les imatges...");
    const browser = await puppeteer.launch({ 
        headless: 'new', 
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
        defaultViewport: { width: 1080, height: 1080 },
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu'
        ]
    });
    const base64Logo = await getBase64Logo();

    // 1. GENERAR IMATGE SEMÀFOR
    console.log("Generant imatge Semàfor...");
    const templateSemaforPath = join(__dirname, 'templates', 'template_semafor.html');
    let templateSemafor = await fs.readFile(templateSemaforPath, 'utf8');
    templateSemafor = templateSemafor
        .replace(/{{BG_COLOR}}/g, bgColor)
        .replace(/{{TEXT_COLOR}}/g, textColor)
        .replace('{{LOGO_FILTER}}', logoFilter)
        .replace('{{LOGO_SRC}}', base64Logo)
        .replace('{{DATA_AVUI}}', dataAvui)
        .replace('{{NIVELL_ALERTA}}', nivellAlerta)
        .replace('{{PAX_ESTIMATS}}', formatNum(paxEstimats))
        .replace('{{NUM_VAIXELLS}}', numVaixellsAvui);
    
    const page1 = await browser.newPage();
    await page1.setContent(templateSemafor, { waitUntil: 'load' });
    const bufferSemafor = await (await page1.$('#capture-area')).screenshot();

    // 2. GENERAR IMATGE DETALL
    console.log("Generant imatge Detall Vaixells...");
    const templateDetallPath = join(__dirname, 'templates', 'template_detall.html');
    let templateDetall = await fs.readFile(templateDetallPath, 'utf8');
    templateDetall = templateDetall
        .replace(/{{BG_COLOR}}/g, bgColor)
        .replace(/{{TEXT_COLOR}}/g, textColor)
        .replace('{{LOGO_FILTER}}', logoFilter)
        .replace('{{LOGO_SRC}}', base64Logo)
        .replace('{{DATA_AVUI}}', dataAvui)
        .replace('{{DENSE_CLASS}}', numVaixellsAvui > 8 ? 'dense-mode' : '')
        .replace('{{LLISTA_VAIXELLS_HTML}}', llistaVaixellsHtml);
        
    const page2 = await browser.newPage();
    await page2.setContent(templateDetall, { waitUntil: 'load' });
    const bufferDetall = await (await page2.$('#capture-area')).screenshot();

    await browser.close();
    console.log("Dues imatges generades correctament.");

    // Enviament a Telegram
    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
        console.log("Enviant l'àlbum a Telegram...");
        const bot = new Telegraf(TELEGRAM_BOT_TOKEN);
        
        await bot.telegram.sendMediaGroup(TELEGRAM_CHAT_ID, [
            { type: 'photo', media: { source: Buffer.from(bufferSemafor) } },
            { type: 'photo', media: { source: Buffer.from(bufferDetall) } }
        ]);
        
        await bot.telegram.sendMessage(TELEGRAM_CHAT_ID, missatge, {
            parse_mode: 'Markdown'
        });
        console.log("✅ Enviat correctament a Telegram.");
    } else {
        console.log("⚠️ Variables d'entorn de Telegram no presents o en mode prova. Imatges generades correctament en memòria.");
    }
}

// Timeout global per evitar que es pengi a Railway (ex: 40 minuts)
setTimeout(() => {
    console.error("⏳ Timeout global: L'script ha trigat massa (més de 40 minuts). Es força el tancament.");
    process.exit(1);
}, 2400000);

run().then(() => {
    console.log("Fi de l'execució de l'script.");
    process.exit(0);
}).catch(async err => {
    console.error("❌ Error no controlat a l'script:", err);
    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
        try {
            const bot = new Telegraf(TELEGRAM_BOT_TOKEN);
            await bot.telegram.sendMessage(TELEGRAM_CHAT_ID, `⚠️ Error Intern de Processament: Ha fallat la generació de l'alerta.\n\nMotiu: ${err.message}`);
        } catch (tErr) {
            console.error("No s'ha pogut enviar error intern a Telegram", tErr);
        }
    }
    process.exit(1);
});
