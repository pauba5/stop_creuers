const fs = require('fs');
const path = require('path');

// Load September stats
const statsPath = path.join(__dirname, 'september_stats.json');
const stats = JSON.parse(fs.readFileSync(statsPath, 'utf8'));

// Logos and Photo Backgrounds
const stopCreuersWhiteLogo = fs.readFileSync(path.join(__dirname, '..', '..', 'logo_base64.txt'), 'utf8').replace(/\n/g, '');
const stopCreuersWhiteLogoSrc = 'data:image/png;base64,' + stopCreuersWhiteLogo;

// Background photos uploaded by user
const bgSlide1 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide1_b64.txt'), 'utf8');
const bgSlide2 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide2_b64.txt'), 'utf8');
const bgSlide3 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide3_rc_b64.txt'), 'utf8');
const bgSlide4 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide4_b64.txt'), 'utf8');

const monthName = "Setembre";
const yearText = "26";
const headerTitle = `Informe ${monthName} ${yearText}`;

// Format helper with guaranteed dot thousand separator
const fmtNum = (num) => Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const carsEq = fmtNum(stats.total_co2 / 0.12);

const htmlWrapper = (content, bgImage = null, overlayDarkness = '0.68') => `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=PT+Sans:wght@400;700&display=swap');
        * {
            box-sizing: border-box;
        }
        body {
            margin: 0;
            padding: 20px;
            background-color: #2b2b2b;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }
        .slide-container {
            width: 1080px;
            height: 1080px;
            background-color: #0b0b0b;
            ${bgImage ? `background-image: url('${bgImage}'); background-size: cover; background-position: center;` : ''}
            position: relative;
            overflow: hidden;
            font-family: 'PT Sans', sans-serif;
            color: #ffffff;
            box-shadow: 0 15px 40px rgba(0,0,0,0.8);
        }
        .overlay {
            position: absolute;
            top: 0; left: 0; width: 100%; height: 100%;
            background: linear-gradient(180deg, rgba(0,0,0,${overlayDarkness}) 0%, rgba(5,5,10,${parseFloat(overlayDarkness)+0.08}) 100%);
            z-index: 1;
        }
        h1, h2, h3, .title-font { font-family: 'Josefin Sans', sans-serif; }
        .highlight { color: #dc3545; }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 4px solid #ffffff;
            padding: 0 50px;
            height: 140px;
            position: relative;
            z-index: 10;
            background: rgba(0, 0, 0, 0.35);
            backdrop-filter: blur(4px);
        }
        .header img {
            height: 62px;
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
        }
        .header-title {
            color: #ffffff;
            font-size: 46px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 2.5px;
            text-shadow: 0 2px 6px rgba(0,0,0,0.8);
        }
        .content {
            padding: 60px;
            height: calc(1080px - 140px);
            display: flex;
            flex-direction: column;
            position: relative;
            z-index: 5;
        }
        .text-shadow {
            text-shadow: 0 4px 12px rgba(0,0,0,0.85);
        }
    </style>
</head>
<body>
    <div class="slide-container">
        ${bgImage ? '<div class="overlay"></div>' : ''}
        <div class="header">
            <img src="${stopCreuersWhiteLogoSrc}" alt="Stop Creuers Logo">
            <div class="header-title title-font">${headerTitle}</div>
        </div>
        ${content}
    </div>
</body>
</html>`;

const monthPctVal = stats.month_pct !== undefined ? stats.month_pct : 0;
const ytdPctVal = stats.ytd_pct !== undefined ? stats.ytd_pct : 0;
const monthPctText = monthPctVal >= 0 ? `+${monthPctVal.toFixed(1)}%` : `${monthPctVal.toFixed(1)}%`;
const ytdPctText = ytdPctVal >= 0 ? `+${ytdPctVal.toFixed(1)}%` : `${ytdPctVal.toFixed(1)}%`;

// ==========================================
// SLIDE 1: RESUM GENERAL
// ==========================================
const slide1 = htmlWrapper(`
    <div class="content" style="align-items: center; justify-content: center; text-align: center;">
        
        <div style="display: flex; gap: 70px; justify-content: center; align-items: center; width: 100%; margin-bottom: 70px;">
            <div style="text-align: center;">
                <div class="title-font highlight text-shadow" style="font-size: 175px; line-height: 1;">${fmtNum(stats.total_pax)}</div>
                <div class="text-shadow" style="font-size: 48px; font-weight: bold; text-transform: uppercase; margin-top: 10px; letter-spacing: 2px; color: #ffffff;">Creueristes</div>
            </div>
            <div style="border-left: 4px solid rgba(255,255,255,0.4); height: 230px;"></div>
            <div style="text-align: center;">
                <div class="title-font highlight text-shadow" style="font-size: 175px; line-height: 1;">${stats.total_ships}</div>
                <div class="text-shadow" style="font-size: 48px; font-weight: bold; text-transform: uppercase; margin-top: 10px; letter-spacing: 2px; color: #ffffff;">Creuers</div>
            </div>
        </div>
        
        <div style="display: flex; gap: 30px; background: rgba(10, 10, 15, 0.75); border: 2px solid rgba(255,255,255,0.2); backdrop-filter: blur(10px); color: white; padding: 35px 30px; width: 95%; border-radius: 16px; box-sizing: border-box; margin: 0 auto; box-shadow: 0 10px 30px rgba(0,0,0,0.6);">
            <div style="flex: 1; text-align: center;">
                <div class="title-font highlight text-shadow" style="font-size: 92px; line-height: 1;">${monthPctText}</div>
                <div style="font-size: 26px; font-weight: bold; text-transform: uppercase; margin-top: 15px; color: #ffffff; letter-spacing: 1px;">Vs. ${monthName} 2025</div>
            </div>
            <div style="border-left: 2px solid rgba(255,255,255,0.3);"></div>
            <div style="flex: 1; text-align: center;">
                <div class="title-font highlight text-shadow" style="font-size: 92px; line-height: 1;">${ytdPctText}</div>
                <div style="font-size: 26px; font-weight: bold; text-transform: uppercase; margin-top: 15px; color: #ffffff; letter-spacing: 1px;">Acumulat 2026 vs 2025</div>
            </div>
        </div>
    </div>
`, bgSlide1, '0.65');

// ==========================================
// SLIDE 2: TOP 3 MEGACREUERS
// ==========================================
const s1 = stats.top_ships[0] || { ship_name: 'MSC WORLD EUROPA', capacity: 6762, company: 'MSC Cruises' };
const s2 = stats.top_ships[1] || { ship_name: 'AIDACOSMA', capacity: 6600, company: 'AIDA Cruises' };
const s3 = stats.top_ships[2] || { ship_name: 'COSTA SMERALDA', capacity: 6554, company: 'Costa Cruises' };

const slide2 = htmlWrapper(`
    <div class="content" style="justify-content: flex-end; padding-bottom: 50px;">
        <h1 class="title-font text-shadow" style="font-size: 68px; text-align: center; margin-bottom: 45px; margin-top: 0; color: #ffffff; letter-spacing: 2px;">TOP 3 MEGACREUERS</h1>
        <div style="display: flex; justify-content: center; align-items: flex-end; gap: 24px; height: 600px;">
            <!-- Rank 2 -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 300px;">
                <div style="font-size: 75px; margin-bottom: 10px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.6));">🚢</div>
                <div class="title-font text-shadow" style="font-size: 28px; text-align: center; color: #fff; min-height: 65px; display: flex; align-items: center;">${s2.ship_name}</div>
                <div class="highlight text-shadow" style="font-size: 38px; font-weight: bold;">${fmtNum(s2.capacity)} pax</div>
                <div style="color: #ddd; font-size: 22px; margin-bottom: 16px; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">${s2.company}</div>
                <div style="background: rgba(45, 45, 55, 0.85); border: 2px solid rgba(255,255,255,0.25); border-bottom: none; width: 100%; height: 160px; display: flex; justify-content: center; align-items: flex-start; color: white; font-size: 80px; font-weight: bold; padding-top: 20px; border-radius: 12px 12px 0 0; box-shadow: 0 -5px 20px rgba(0,0,0,0.5);">2</div>
            </div>
            <!-- Rank 1 -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 330px;">
                <div style="font-size: 90px; margin-bottom: 10px; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.7));">🚢</div>
                <div class="title-font text-shadow" style="font-size: 32px; text-align: center; color: #fff; min-height: 65px; display: flex; align-items: center;">${s1.ship_name}</div>
                <div class="highlight text-shadow" style="font-size: 42px; font-weight: bold;">${fmtNum(s1.capacity)} pax</div>
                <div style="color: #ddd; font-size: 24px; margin-bottom: 16px; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">${s1.company}</div>
                <div style="background: #dc3545; border: 2px solid rgba(255,255,255,0.4); border-bottom: none; width: 100%; height: 260px; display: flex; justify-content: center; align-items: flex-start; color: white; font-size: 100px; font-weight: bold; padding-top: 20px; border-radius: 14px 14px 0 0; box-shadow: 0 -5px 25px rgba(220,53,69,0.5);">1</div>
            </div>
            <!-- Rank 3 -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 300px;">
                <div style="font-size: 75px; margin-bottom: 10px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.6));">🚢</div>
                <div class="title-font text-shadow" style="font-size: 28px; text-align: center; color: #fff; min-height: 65px; display: flex; align-items: center;">${s3.ship_name}</div>
                <div class="highlight text-shadow" style="font-size: 38px; font-weight: bold;">${fmtNum(s3.capacity)} pax</div>
                <div style="color: #ddd; font-size: 22px; margin-bottom: 16px; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">${s3.company}</div>
                <div style="background: rgba(30, 30, 35, 0.85); border: 2px solid rgba(255,255,255,0.2); border-bottom: none; width: 100%; height: 110px; display: flex; justify-content: center; align-items: flex-start; color: white; font-size: 80px; font-weight: bold; padding-top: 15px; border-radius: 12px 12px 0 0; box-shadow: 0 -5px 20px rgba(0,0,0,0.5);">3</div>
            </div>
        </div>
    </div>
`, bgSlide2, '0.70');

// ==========================================
// SLIDE 3: TOP EMPRESES
// ==========================================
const maxCompCap = stats.top_companies[0].pax;
const generateCompanyRow = (name, pax) => {
    if (name.includes('Altres')) return '';
    const percent = Math.max(Math.round((pax / maxCompCap) * 100), 8);
    return `
        <div style="margin-bottom: 28px; background: rgba(10, 10, 15, 0.72); border: 1.5px solid rgba(255,255,255,0.18); backdrop-filter: blur(8px); padding: 20px 28px; border-radius: 14px; border-left: 7px solid #dc3545; box-shadow: 0 8px 24px rgba(0,0,0,0.6);">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px;">
                <div class="title-font text-shadow" style="font-size: 40px; font-weight: bold; color: #fff;">${name}</div>
                <div class="highlight text-shadow" style="font-size: 40px; font-weight: bold;">${fmtNum(pax)} <span style="font-size: 26px; color: #ddd; font-weight: normal;">pax</span></div>
            </div>
            <div style="background: rgba(255,255,255,0.12); width: 100%; height: 26px; border-radius: 13px; overflow: hidden; padding: 2px;">
                <div style="width: ${percent}%; background: linear-gradient(90deg, #dc3545, #ff5c6d); height: 100%; border-radius: 11px; box-shadow: 0 0 12px rgba(220,53,69,0.5);"></div>
            </div>
        </div>
    `;
};

const slide3 = htmlWrapper(`
    <div class="content" style="justify-content: center; padding-top: 30px;">
        <h1 class="title-font text-shadow" style="font-size: 68px; text-align: center; margin-bottom: 50px; margin-top: 0; color: #ffffff; letter-spacing: 2px;">TOP EMPRESES</h1>
        <div style="width: 95%; margin: 0 auto;">
            ${stats.top_companies.map(c => generateCompanyRow(c.name, c.pax)).join('')}
        </div>
    </div>
`, bgSlide3, '0.72');

// ==========================================
// SLIDE 4: TONES DE CO2
// ==========================================
const slide4Content = `
    <div class="content" style="align-items: center; justify-content: center; text-align: center; padding-top: 70px;">
        <div class="title-font highlight text-shadow" style="font-size: 210px; line-height: 1; margin-bottom: 20px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.9));">${fmtNum(stats.total_co2)}</div>
        <div class="text-shadow" style="font-size: 68px; color: #ffffff; font-weight: bold; text-transform: uppercase; margin-bottom: 45px; letter-spacing: 2.5px;">TONES DE CO₂</div>
        <div style="background: rgba(10, 10, 15, 0.75); border: 2px solid rgba(255,255,255,0.25); border-radius: 16px; padding: 25px 40px; width: 85%; margin: 0 auto; backdrop-filter: blur(8px); box-shadow: 0 10px 30px rgba(0,0,0,0.7);">
            <div style="font-size: 44px; color: #eee; line-height: 1.4;">Equivalent a <span style="color: #ffffff; font-weight: bold; text-decoration: underline; text-decoration-color: #dc3545;">~${carsEq} cotxes</span> circulant tot el mes</div>
        </div>
    </div>
`;

const slide4 = htmlWrapper(slide4Content, bgSlide4, '0.62');

// Output preview HTML files
fs.writeFileSync(path.join(__dirname, 'preview_slide1.html'), slide1);
fs.writeFileSync(path.join(__dirname, 'preview_slide2.html'), slide2);
fs.writeFileSync(path.join(__dirname, 'preview_slide3.html'), slide3);
fs.writeFileSync(path.join(__dirname, 'preview_slide4.html'), slide4);

console.log('September slides generated successfully: preview_slide1.html to preview_slide4.html');
