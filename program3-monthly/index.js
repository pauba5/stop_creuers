import { supabase } from '../lib/supabase.js';
import puppeteer from 'puppeteer';
import { Telegraf } from 'telegraf';
import fs from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
const chatId = process.env.TELEGRAM_CHAT_ID;

const monthNames = ["Gener", "Febrer", "Març", "Abril", "Maig", "Juny", "Juliol", "Agost", "Setembre", "Octubre", "Novembre", "Desembre"];

async function runMonthlyReport() {
    console.log("Iniciant generació d'informe mensual...");
    
    const now = new Date();
    // Default to previous month
    let targetMonth = now.getMonth() - 1;
    let targetYear = now.getFullYear();
    if (targetMonth < 0) {
        targetMonth = 11;
        targetYear -= 1;
    }
    
    const firstDay = new Date(targetYear, targetMonth, 1);
    const lastDay = new Date(targetYear, targetMonth + 1, 0); 
    
    const firstDayStr = firstDay.toISOString().split('T')[0];
    const lastDayStr = lastDay.toISOString().split('T')[0];
    
    console.log(`Analitzant dades del ${firstDayStr} al ${lastDayStr}...`);
    
    // 1. Fetch cruises for the month
    const { data: monthCruises, error: err1 } = await supabase
        .from('cruises')
        .select('*')
        .gte('arrival_date', firstDayStr)
        .lte('arrival_date', lastDayStr);
        
    if (err1) throw err1;
    
    // 2. Fetch YTD this year (Jan 1 to lastDay)
    const ytdFirstDayThisYear = new Date(targetYear, 0, 1).toISOString().split('T')[0];
    const { data: ytdThisYearCruises, error: err2 } = await supabase
        .from('cruises')
        .select('capacity')
        .gte('arrival_date', ytdFirstDayThisYear)
        .lte('arrival_date', lastDayStr);
        
    if (err2) throw err2;
    
    // 3. Fetch YTD last year
    const ytdFirstDayLastYear = new Date(targetYear - 1, 0, 1).toISOString().split('T')[0];
    const ytdLastDayLastYear = new Date(targetYear - 1, targetMonth + 1, 0).toISOString().split('T')[0];
    
    const { data: ytdLastYearCruises, error: err3 } = await supabase
        .from('cruises')
        .select('capacity')
        .gte('arrival_date', ytdFirstDayLastYear)
        .lte('arrival_date', ytdLastDayLastYear);
        
    if (err3) throw err3;

    // --- Calculations ---
    const totalShips = monthCruises.length;
    const totalPassengers = monthCruises.reduce((sum, c) => sum + (c.capacity || 0), 0);
    const totalCO2 = monthCruises.reduce((sum, c) => sum + (Number(c.co2_emissions_estimate) || 0), 0);
    
    const ytdPassengersThisYear = ytdThisYearCruises.reduce((sum, c) => sum + (c.capacity || 0), 0);
    const ytdPassengersLastYear = ytdLastYearCruises.reduce((sum, c) => sum + (c.capacity || 0), 0);
    
    let ytdPercentage = 0;
    if (ytdPassengersLastYear > 0) {
        ytdPercentage = ((ytdPassengersThisYear - ytdPassengersLastYear) / ytdPassengersLastYear) * 100;
    }
    const percentageText = ytdPercentage >= 0 ? `+${ytdPercentage.toFixed(1)}%` : `${ytdPercentage.toFixed(1)}%`;
    
    // Distinct ships by name
    const uniqueShipsMap = new Map();
    monthCruises.forEach(c => {
        if (!uniqueShipsMap.has(c.ship_name) || uniqueShipsMap.get(c.ship_name).capacity < c.capacity) {
            uniqueShipsMap.set(c.ship_name, c);
        }
    });
    const topUniqueShips = Array.from(uniqueShipsMap.values())
        .sort((a, b) => (b.capacity || 0) - (a.capacity || 0))
        .slice(0, 5);
    
    // Top Companies
    const companyTotals = {};
    monthCruises.forEach(c => {
        const comp = c.company || 'Desconeguda';
        if (!companyTotals[comp]) companyTotals[comp] = 0;
        companyTotals[comp] += (c.capacity || 0);
    });
    
    const topCompanies = Object.entries(companyTotals)
        .map(([name, cap]) => ({ name, capacity: cap }))
        .sort((a, b) => b.capacity - a.capacity)
        .slice(0, 5);

    // --- HTML Generation ---
    const monthName = monthNames[targetMonth];
    const year = targetYear;
    
    let html1 = await fs.readFile(join(__dirname, 'templates/slide1.html'), 'utf8');
    html1 = html1.replace(/{{MONTH_NAME}}/g, monthName)
                 .replace(/{{YEAR}}/g, year)
                 .replace(/{{TOTAL_PASSENGERS}}/g, totalPassengers.toLocaleString('es-ES'))
                 .replace(/{{TOTAL_SHIPS}}/g, totalShips)
                 .replace(/{{YTD_PASSENGERS}}/g, ytdPassengersThisYear.toLocaleString('es-ES'))
                 .replace(/{{YTD_PERCENTAGE}}/g, percentageText);
                 
    let html2 = await fs.readFile(join(__dirname, 'templates/slide2.html'), 'utf8');
    let shipsHtml = topUniqueShips.map((s, i) => `
        <div class="flex justify-between items-end border-b-4 border-gray-200 pb-4">
            <div class="text-5xl font-bold title-font uppercase text-black">${i+1}. ${s.ship_name}</div>
            <div class="text-5xl highlight font-bold title-font">${(s.capacity || 0).toLocaleString('es-ES')} pax</div>
        </div>
    `).join('');
    html2 = html2.replace(/{{MONTH_NAME}}/g, monthName)
                 .replace(/{{YEAR}}/g, year)
                 .replace(/{{SHIPS_HTML}}/g, shipsHtml);
                 
    let html3 = await fs.readFile(join(__dirname, 'templates/slide3.html'), 'utf8');
    const maxCompCap = topCompanies.length > 0 ? topCompanies[0].capacity : 1;
    let companiesHtml = topCompanies.map(c => `
        <div class="w-full">
            <div class="flex justify-between items-end text-5xl mb-3 font-bold title-font uppercase text-black">
                <span>${c.name}</span> <span class="highlight">${c.capacity.toLocaleString('es-ES')} pax</span>
            </div>
            <div class="w-full bg-gray-200 h-8">
                <div class="bg-black h-full" style="width: ${(c.capacity / maxCompCap * 100).toFixed(1)}%"></div>
            </div>
        </div>
    `).join('');
    html3 = html3.replace(/{{MONTH_NAME}}/g, monthName)
                 .replace(/{{YEAR}}/g, year)
                 .replace(/{{COMPANIES_HTML}}/g, companiesHtml);
                 
    let html4 = await fs.readFile(join(__dirname, 'templates/slide4.html'), 'utf8');
    const carsEquivalent = Math.round(totalCO2 / 0.12);
    html4 = html4.replace(/{{MONTH_NAME}}/g, monthName)
                 .replace(/{{YEAR}}/g, year)
                 .replace(/{{TOTAL_CO2}}/g, Math.round(totalCO2).toLocaleString('es-ES'))
                 .replace(/{{CARS_EQUIVALENT}}/g, carsEquivalent.toLocaleString('es-ES'));

    // --- Puppeteer ---
    console.log("Generant imatges amb Puppeteer...");
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1080 });
    
    const buffers = [];
    
    await page.setContent(html1, { waitUntil: 'networkidle0' });
    buffers.push(await page.screenshot({ type: 'png' }));
    
    await page.setContent(html2, { waitUntil: 'networkidle0' });
    buffers.push(await page.screenshot({ type: 'png' }));
    
    await page.setContent(html3, { waitUntil: 'networkidle0' });
    buffers.push(await page.screenshot({ type: 'png' }));
    
    await page.setContent(html4, { waitUntil: 'networkidle0' });
    buffers.push(await page.screenshot({ type: 'png' }));
    
    await browser.close();
    
    // --- Telegram ---
    if (!chatId || !process.env.TELEGRAM_BOT_TOKEN) {
        console.warn("Variables de Telegram no configurades (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID). Guardant imatges en local per debugar.");
        await fs.writeFile(join(__dirname, 'slide1.png'), buffers[0]);
        await fs.writeFile(join(__dirname, 'slide2.png'), buffers[1]);
        await fs.writeFile(join(__dirname, 'slide3.png'), buffers[2]);
        await fs.writeFile(join(__dirname, 'slide4.png'), buffers[3]);
        console.log("Imatges guardades a la carpeta program3-monthly.");
    } else {
        console.log("Enviant imatges a Telegram...");
        const caption = `📊 *RESUM MENSUAL: ${monthName.toUpperCase()} ${year}*\n\nAquest és l'impacte dels creuers al Port de Barcelona durant l'últim mes. Més de ${totalPassengers.toLocaleString('es-ES')} creueristes ens han visitat.\n\n#StopCreuers #Barcelona`;
        
        await bot.telegram.sendMediaGroup(chatId, [
            { type: 'photo', media: { source: buffers[0] }, caption: caption, parse_mode: 'Markdown' },
            { type: 'photo', media: { source: buffers[1] } },
            { type: 'photo', media: { source: buffers[2] } },
            { type: 'photo', media: { source: buffers[3] } }
        ]);
        console.log("Enviat correctament.");
    }
}

runMonthlyReport().catch(console.error);
