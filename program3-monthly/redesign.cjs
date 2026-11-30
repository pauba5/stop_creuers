const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'templates');

const slide1 = `<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=PT+Sans:wght@400;700&display=swap');
        body { font-family: 'PT Sans', sans-serif; background-color: #ffffff; color: #000000; width: 1080px; height: 1080px; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 5rem; }
        h1, h2, h3, .title-font { font-family: 'Josefin Sans', sans-serif; }
        .highlight { color: #dc3545; }
    </style>
</head>
<body>
    <!-- Use absolute path relative to the file so puppeteer and preview both find it -->
    <img src="file://${path.resolve(__dirname, '../program1-daily/assets/logo.png')}" style="position: absolute; top: 3rem; right: 4rem; height: 70px;">
    
    <h3 class="text-4xl text-gray-500 mb-2 uppercase tracking-widest font-bold">Resum Mensual • {{MONTH_NAME}} {{YEAR}}</h3>
    <h1 class="text-[8rem] font-bold mb-20 leading-none title-font">L'IMPACTE<br>DEL MES</h1>
    
    <div class="flex gap-16 w-full justify-center">
        <div class="text-center">
            <div class="text-[9rem] font-bold highlight leading-none title-font">{{TOTAL_PASSENGERS}}</div>
            <div class="text-5xl font-bold uppercase mt-2">Creueristes</div>
        </div>
        <div class="text-center border-l-4 border-gray-300 pl-16">
            <div class="text-[9rem] font-bold text-black leading-none title-font">{{TOTAL_SHIPS}}</div>
            <div class="text-5xl font-bold uppercase mt-2">Vaixells</div>
        </div>
    </div>
    
    <div class="mt-24 w-full text-center">
        <div class="text-[9rem] font-bold highlight leading-none title-font">{{YTD_PERCENTAGE}}</div>
        <div class="text-4xl uppercase font-bold mt-2 text-gray-600">Creueristes aquest any respecte l'anterior</div>
    </div>
</body>
</html>`;

const slide2 = `<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=PT+Sans:wght@400;700&display=swap');
        body { font-family: 'PT Sans', sans-serif; background-color: #ffffff; color: #000000; width: 1080px; height: 1080px; display: flex; flex-direction: column; padding: 6rem 5rem; }
        h1, h2, h3, .title-font { font-family: 'Josefin Sans', sans-serif; }
        .highlight { color: #dc3545; }
    </style>
</head>
<body>
    <img src="file://${path.resolve(__dirname, '../program1-daily/assets/logo.png')}" style="position: absolute; top: 3rem; right: 4rem; height: 70px;">
    
    <h3 class="text-4xl text-gray-500 mb-2 uppercase tracking-widest font-bold">Els Més Grans • {{MONTH_NAME}} {{YEAR}}</h3>
    <h1 class="text-7xl font-bold mb-16 title-font">TOP 5 MEGACREUERS</h1>
    
    <div class="flex-1 flex flex-col gap-10 w-full">
        {{SHIPS_HTML}}
    </div>
</body>
</html>`;

const slide3 = `<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=PT+Sans:wght@400;700&display=swap');
        body { font-family: 'PT Sans', sans-serif; background-color: #ffffff; color: #000000; width: 1080px; height: 1080px; display: flex; flex-direction: column; padding: 6rem 5rem; }
        h1, h2, h3, .title-font { font-family: 'Josefin Sans', sans-serif; }
        .highlight { color: #dc3545; }
    </style>
</head>
<body>
    <img src="file://${path.resolve(__dirname, '../program1-daily/assets/logo.png')}" style="position: absolute; top: 3rem; right: 4rem; height: 70px;">

    <h3 class="text-4xl text-gray-500 mb-2 uppercase tracking-widest font-bold">Qui porta més gent? • {{MONTH_NAME}} {{YEAR}}</h3>
    <h1 class="text-7xl font-bold mb-16 title-font">TOP EMPRESES</h1>
    
    <div class="flex-1 flex flex-col gap-10 w-full mt-4">
        {{COMPANIES_HTML}}
    </div>
</body>
</html>`;

const slide4 = `<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=PT+Sans:wght@400;700&display=swap');
        body { font-family: 'PT Sans', sans-serif; background-color: #ffffff; color: #000000; width: 1080px; height: 1080px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 5rem; }
        h1, h2, h3, .title-font { font-family: 'Josefin Sans', sans-serif; }
        .highlight { color: #dc3545; }
    </style>
</head>
<body>
    <img src="file://${path.resolve(__dirname, '../program1-daily/assets/logo.png')}" style="position: absolute; top: 3rem; right: 4rem; height: 70px;">

    <h3 class="text-4xl text-gray-500 mb-2 uppercase tracking-widest font-bold">Impacte Ambiental • {{MONTH_NAME}} {{YEAR}}</h3>
    <h1 class="text-[7rem] font-bold mb-16 title-font uppercase">Emissions de CO2</h1>
    
    <div class="border-8 border-black p-16 w-full mb-16">
        <div class="text-[14rem] font-bold highlight mb-4 leading-none title-font">{{TOTAL_CO2}}</div>
        <div class="text-6xl font-bold uppercase tracking-wider text-black title-font">Tones de CO2</div>
    </div>
    
    <p class="text-5xl font-bold leading-tight w-4/5">Això equival a les emissions d'uns <br><span class="highlight text-[6rem] leading-[1.2] title-font">{{CARS_EQUIVALENT}} cotxes</span><br>circulant tot el mes.</p>
</body>
</html>`;

fs.writeFileSync(path.join(templatesDir, 'slide1.html'), slide1);
fs.writeFileSync(path.join(templatesDir, 'slide2.html'), slide2);
fs.writeFileSync(path.join(templatesDir, 'slide3.html'), slide3);
fs.writeFileSync(path.join(templatesDir, 'slide4.html'), slide4);
