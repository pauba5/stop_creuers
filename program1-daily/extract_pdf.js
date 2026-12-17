import { execSync } from 'child_process';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Filtre de ferris i vaixells no creuer segons la metodologia
export const ferryKeywords = [
    'GNV', 'GRIMALDI', 'BALEARIA', 'TRASMED', 'CRUISE ROMA', 'CRUISE BARCELONA', 
    'CRUISE SARDEGNA', 'CRUISE EUROPA', 'TENACIA', 'ABEL MATUTES', 
    'MARGARITA SALAS', 'CIUDAD DE', 'HYPATIA', 'ROSALIND FRANKLIN', 'KERRY', 
    'VOLCAN DE', 'MARTIN I SOLER', 'MARTÍN I SOLER', 'FLORENCIA', 'EXCELLENT', 
    'EXCELSIOR', 'LA SUPREMA', 'LA SUPERBA', 'ECO ', 'ELEANOR', 'SICILIA', 'NAPOLI', 
    'CAP DE BARBARIA', 'RAMON LLULL', 'JAUME', 'MARIE CURIE', 'VISUVIUS',
    'GUBAL', 'DENIA', 'JINANAH', 'ULUSOY', 'EUROCARGO', 'BAHAMA MAMA',
    'RUSADIR', 'PASSIO PER FORMENTERA', 'POETA LOPEZ', 'CECILIA PAYNE',
    'GOLDEN BRIDGE'
];

// Noms exactes de ferris/ro-ro per evitar falsos positius amb creuers (ex: MAJESTIC vs MAJESTIC PRINCESS)
export const ferryExactNames = new Set([
    'MAJESTIC', 'FANTASTIC', 'SPLENDID', 'SUPERBA', 'SUPREMA',
    'FORZA', 'ELYSSA', 'VENEZIA', 'ALLEGRA', 'AZZURRA', 'ARIES', 'ANTARES',
    'ULYSSE', 'CARTHAGE', 'TANIT', 'SALAMMBO', 'AMILCAR'
]);

// Molls exclusius de ferris, Ro-Ro i mercaderies (tots els creuers atraquen a Moll Adossat 01* o WTC 18*)
export function isNonCruiseDock(moll) {
    if (!moll) return false;
    return /^(19|20|21|27|3\d)[A-Z]?$/i.test(moll.trim());
}

export function isFerry(shipName) {
    if (!shipName) return false;
    const name = shipName.toUpperCase().trim();
    if (ferryExactNames.has(name)) return true;
    return ferryKeywords.some(keyword => name.includes(keyword));
}

/**
 * Descarrega el PDF de previsions a 7 dies des del servidor de plànols o Open Data
 */
export async function downloadForecastPdf(destinationPath) {
    const urls = [
        "https://planolws.portdebarcelona.cat/sftp/api/public/dl/CY2NbSpY/PortBcnCreuersFerris7dies.pdf",
        "https://opendata.portdebarcelona.cat/dataset/0a5f703d-35e5-4262-84ac-b6930239f4aa/resource/695fb2cc-6a71-43a1-a040-4d907b6a2472/download/portbcncreuersferris7dies.pdf"
    ];

    let lastError = null;

    for (const url of urls) {
        try {
            console.log(`[PDF] Descarregant previsió a 7 dies des de: ${url}...`);
            const response = await axios.get(url, {
                responseType: 'arraybuffer',
                timeout: 30000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            });

            await fs.writeFile(destinationPath, response.data);
            console.log(`[PDF] Descarregat correctament a ${destinationPath}`);
            return true;
        } catch (err) {
            console.warn(`[PDF] Error descarregant de ${url}: ${err.message}. Provant següent...`);
            lastError = err;
        }
    }

    throw new Error(`No s'ha pogut descarregar el PDF de cap font: ${lastError?.message}`);
}

/**
 * Converteix les pàgines del PDF a PNG i extreu les escales via OCR Tesseract
 */
export async function parsePdfForecast(pdfPath) {
    const pngPattern = join(__dirname, 'temp_ocr_page_%d.png');
    console.log(`[OCR] Convertint pàgines del PDF a PNG en escala de grisos...`);
    
    // Convertim fins a 7 pàgines (1 per dia) amb Ghostscript
    execSync(`gs -dNOPAUSE -dBATCH -sDEVICE=pnggray -r300 -dFirstPage=1 -dLastPage=7 -sOutputFile="${pngPattern}" "${pdfPath}"`);
    
    const dirFiles = await fs.readdir(__dirname);
    const pngFiles = dirFiles
        .filter(f => f.startsWith('temp_ocr_page_') && f.endsWith('.png'))
        .sort((a, b) => {
            const numA = parseInt(a.replace('temp_ocr_page_', '').replace('.png', ''), 10);
            const numB = parseInt(b.replace('temp_ocr_page_', '').replace('.png', ''), 10);
            return numA - numB;
        });

    console.log(`[OCR] S'han generat ${pngFiles.length} pàgines. Processant OCR amb Tesseract...`);

    const allCalls = [];
    const lineRegex = /^(\d{2}[\.,]\d{3})\s+(.+?)\s+([0-9O][0-9][A-Z]|\b[A-Z0-9]{2,3}\b)\s+(\d{2}\/\d{2}\s+\d{2}:\d{2})\s+(.+?)\s+(\d{2}\/\d{2}\s+\d{2}:\d{2})\s+(.+)$/gm;

    for (const file of pngFiles) {
        const filePath = join(__dirname, file);
        try {
            const ocrText = execSync(`tesseract "${filePath}" stdout --psm 6`).toString();
            
            // Extreure la data de la capçalera de la pàgina (Creuers i Transbordadors DD/MM/YYYY)
            const dateMatch = ocrText.match(/Creuers i Transbordadors\s+(\d{2}\/\d{2}\/\d{4})/i);
            const pageDate = dateMatch ? dateMatch[1] : null;

            let match;
            while ((match = lineRegex.exec(ocrText)) !== null) {
                const escala = match[1].replace(',', '.');
                const vaixell = match[2].trim().toUpperCase();
                const moll = match[3].replace(/^O/, '0').trim();
                
                const arribadaParts = match[4].trim().split(/\s+/);
                const sortidaParts = match[6].trim().split(/\s+/);
                
                const arribadaData = arribadaParts[0];
                const arribadaHora = arribadaParts[1] || '';
                const sortidaData = sortidaParts[0];
                const sortidaHora = sortidaParts[1] || '';
                
                const origen = match[5].trim();
                const rawDesti = match[7].trim();
                const cleanDesti = rawDesti.split(/(?:\||Port de Barcelona|Mercaderies|Vaixells|Terminal|Cabotatge|Adossat|WTC|;)/i)[0].trim().replace(/[,;.]$/, '');

                allCalls.push({
                    escala,
                    vaixell,
                    moll,
                    arribadaData,
                    arribadaHora,
                    sortidaData,
                    sortidaHora,
                    origen,
                    desti: cleanDesti,
                    pageDate
                });
            }
        } catch (err) {
            console.warn(`[OCR] Error a la pàgina ${file}: ${err.message}. Continuem...`);
        } finally {
            await fs.unlink(filePath).catch(() => {});
        }
    }

    return allCalls;
}

/**
 * Obté les escales de creuers per a la data d'avui (o una data donada en format DD/MM/YYYY)
 */
export async function getCruiseCallsForDate(targetDateStr) {
    const pdfPath = join(__dirname, 'temp_7dies.pdf');
    try {
        await downloadForecastPdf(pdfPath);
        const allCalls = await parsePdfForecast(pdfPath);
        
        console.log(`[PREVISIÓ] Total escales trobades al PDF a 7 dies: ${allCalls.length}`);
        if (allCalls.length === 0) {
            throw new Error("L'OCR del PDF no ha pogut extreure cap escala.");
        }
        
        // Filtrem per la data sol·licitada: prioritzem coincidència exacta de pàgina
        let callsOnDate = allCalls.filter(call => call.pageDate === targetDateStr);
        const exactPageFound = callsOnDate.length > 0;

        if (!exactPageFound) {
            // Fallback només si l'OCR no ha llegit la capçalera de data d'aquella pàgina
            const [dd, mm] = targetDateStr.split('/');
            const shortDate = `${dd}/${mm}`;
            callsOnDate = allCalls.filter(call => call.arribadaData === shortDate || call.sortidaData === shortDate);
        }

        if (callsOnDate.length === 0) {
            throw new Error(`No s'ha trobat cap escala (ni creuers ni ferris) al PDF per a la data ${targetDateStr}.`);
        }

        // Dedupliquem per número d'escala / nom de vaixell per evitar comptar dos cops un vaixell que fa nit
        const seen = new Set();
        const uniqueCallsOnDate = callsOnDate.filter(call => {
            const key = call.escala ? `${call.escala}|${call.vaixell}` : `${call.vaixell}|${call.arribadaData}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });

        // Excloem ferris i molls exclusius de mercaderies/ferris (ex: Ro-Ro al moll 30A)
        const cruiseCalls = uniqueCallsOnDate.filter(call => !isFerry(call.vaixell) && !isNonCruiseDock(call.moll));
        
        console.log(`[PREVISIÓ] Escales totals del dia ${targetDateStr}: ${uniqueCallsOnDate.length} -> Creuers identificats: ${cruiseCalls.length}`);
        return cruiseCalls;
    } finally {
        await fs.unlink(pdfPath).catch(() => {});
    }
}
