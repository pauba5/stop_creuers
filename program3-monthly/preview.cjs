const fs = require('fs');
const path = require('path');

const monthName = 'Agost';
const year = '2026';
const totalPassengers = '154.320';
const totalShips = '42';
const ytdPassengersThisYear = '1.200.500';
const percentageText = '+12.5%';
const totalCO2 = '15.400';
const carsEquivalent = '128.333';

const shipsHtml = `
    <div class="flex justify-between items-end border-b-4 border-gray-200 pb-4">
        <div class="text-5xl font-bold title-font uppercase text-black">1. WONDER OF THE SEAS</div>
        <div class="text-5xl highlight font-bold title-font">6.988 pax</div>
    </div>
    <div class="flex justify-between items-end border-b-4 border-gray-200 pb-4">
        <div class="text-5xl font-bold title-font uppercase text-black">2. SYMPHONY OF THE SEAS</div>
        <div class="text-5xl highlight font-bold title-font">6.680 pax</div>
    </div>
    <div class="flex justify-between items-end border-b-4 border-gray-200 pb-4">
        <div class="text-5xl font-bold title-font uppercase text-black">3. COSTA SMERALDA</div>
        <div class="text-5xl highlight font-bold title-font">6.554 pax</div>
    </div>
    <div class="flex justify-between items-end border-b-4 border-gray-200 pb-4">
        <div class="text-5xl font-bold title-font uppercase text-black">4. MSC WORLD EUROPA</div>
        <div class="text-5xl highlight font-bold title-font">6.762 pax</div>
    </div>
    <div class="flex justify-between items-end border-b-4 border-gray-200 pb-4">
        <div class="text-5xl font-bold title-font uppercase text-black">5. OASIS OF THE SEAS</div>
        <div class="text-5xl highlight font-bold title-font">6.780 pax</div>
    </div>
`;

const companiesHtml = `
    <div class="w-full">
        <div class="flex justify-between items-end text-5xl mb-3 font-bold title-font uppercase text-black">
            <span>MSC Cruises</span> <span class="highlight">45.000 pax</span>
        </div>
        <div class="w-full bg-gray-200 h-8">
            <div class="bg-black h-full" style="width: 100%"></div>
        </div>
    </div>
    <div class="w-full">
        <div class="flex justify-between items-end text-5xl mb-3 font-bold title-font uppercase text-black">
            <span>Costa Cruises</span> <span class="highlight">38.000 pax</span>
        </div>
        <div class="w-full bg-gray-200 h-8">
            <div class="bg-black h-full" style="width: 84%"></div>
        </div>
    </div>
    <div class="w-full">
        <div class="flex justify-between items-end text-5xl mb-3 font-bold title-font uppercase text-black">
            <span>Royal Caribbean</span> <span class="highlight">30.000 pax</span>
        </div>
        <div class="w-full bg-gray-200 h-8">
            <div class="bg-black h-full" style="width: 66%"></div>
        </div>
    </div>
`;

['slide1', 'slide2', 'slide3', 'slide4'].forEach(slide => {
    let html = fs.readFileSync(path.join(__dirname, 'templates', slide + '.html'), 'utf8');
    html = html.replace(/{{MONTH_NAME}}/g, monthName)
               .replace(/{{YEAR}}/g, year)
               .replace(/{{TOTAL_PASSENGERS}}/g, totalPassengers)
               .replace(/{{TOTAL_SHIPS}}/g, totalShips)
               .replace(/{{YTD_PASSENGERS}}/g, ytdPassengersThisYear)
               .replace(/{{YTD_PERCENTAGE}}/g, percentageText)
               .replace(/{{TOTAL_CO2}}/g, totalCO2)
               .replace(/{{CARS_EQUIVALENT}}/g, carsEquivalent)
               .replace(/{{SHIPS_HTML}}/g, shipsHtml)
               .replace(/{{COMPANIES_HTML}}/g, companiesHtml);
               
    fs.writeFileSync(path.join(__dirname, 'preview_' + slide + '.html'), html);
});
