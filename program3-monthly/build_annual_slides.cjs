const fs = require('fs');
const path = require('path');

// Load annual stats
const statsPath = path.join(__dirname, 'annual_stats.json');
const stats = JSON.parse(fs.readFileSync(statsPath, 'utf8'));

// Logo and Photo Backgrounds
const stopCreuersWhiteLogo = fs.readFileSync(path.join(__dirname, 'assets', 'logo_white_b64.txt'), 'utf8').trim();
const stopCreuersWhiteLogoSrc = 'data:image/png;base64,' + stopCreuersWhiteLogo;

// 4 Background photos
const bgSlide1 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide1_b64.txt'), 'utf8');
const bgSlide2 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide2_b64.txt'), 'utf8');
const bgSlide3 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide3_b64.txt'), 'utf8');
const bgSlide4 = fs.readFileSync(path.join(__dirname, 'assets', 'bg_slide4_b64.txt'), 'utf8');

const headerTitle = "Resum Anual 2026";

// Format helper with dot thousand separator
const fmtNum = (num) => Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const htmlWrapper = (content, bgImage = null, overlayDarkness = '0.70') => `<!DOCTYPE html>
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
            background: rgba(0, 0, 0, 0.40);
            backdrop-filter: blur(6px);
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
            padding: 50px 60px;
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

// ==========================================
// SLIDE 1: VISIÓ GLOBAL (GENER – OCTUBRE)
// ==========================================
const slide1 = htmlWrapper(`
    <div class="content" style="align-items: center; justify-content: center; text-align: center;">
        <div class="title-font text-shadow" style="font-size: 42px; text-transform: uppercase; letter-spacing: 3px; margin-bottom: 35px; color: #f0f0f0;">
            BALANÇ GENER – OCTUBRE
        </div>

        <div style="display: flex; gap: 60px; justify-content: center; align-items: center; width: 100%; margin-bottom: 45px;">
            <div style="text-align: center; flex: 1;">
                <div class="title-font highlight text-shadow" style="font-size: 110px; line-height: 1;">3.760.057</div>
                <div class="text-shadow" style="font-size: 38px; font-weight: bold; text-transform: uppercase; margin-top: 10px; letter-spacing: 2px; color: #ffffff;">Creueristes</div>
                <div style="font-size: 20px; color: #bbb; margin-top: 6px;">Dades gener – octubre</div>
            </div>
            <div style="border-left: 3px solid rgba(255,255,255,0.3); height: 180px;"></div>
            <div style="text-align: center; flex: 1;">
                <div class="title-font highlight text-shadow" style="font-size: 110px; line-height: 1;">804</div>
                <div class="text-shadow" style="font-size: 38px; font-weight: bold; text-transform: uppercase; margin-top: 10px; letter-spacing: 2px; color: #ffffff;">Creuers Arribats</div>
                <div style="font-size: 20px; color: #bbb; margin-top: 6px;">Creuers gener – octubre</div>
            </div>
        </div>
        
        <div style="display: flex; gap: 30px; background: rgba(10, 10, 15, 0.80); border: 2px solid rgba(255,255,255,0.22); backdrop-filter: blur(10px); color: white; padding: 30px 25px; width: 100%; border-radius: 16px; box-sizing: border-box; margin: 0 auto; box-shadow: 0 10px 30px rgba(0,0,0,0.6);">
            <div style="flex: 1; text-align: center;">
                <div class="title-font highlight text-shadow" style="font-size: 76px; line-height: 1;">+5,4%</div>
                <div style="font-size: 24px; font-weight: bold; text-transform: uppercase; margin-top: 10px; color: #ffffff;">Creueristes vs 2025</div>
                <div style="font-size: 18px; color: #aaa; margin-top: 4px;">Mateix període: 3.567.458 pax</div>
            </div>
            <div style="border-left: 2px solid rgba(255,255,255,0.25);"></div>
            <div style="flex: 1; text-align: center;">
                <div class="title-font highlight text-shadow" style="font-size: 76px; line-height: 1;">+4%</div>
                <div style="font-size: 24px; font-weight: bold; text-transform: uppercase; margin-top: 10px; color: #ffffff;">Creuers vs 2025</div>
                <div style="font-size: 18px; color: #aaa; margin-top: 4px;">Mateix període: 774 creuers</div>
            </div>
        </div>

        <div style="margin-top: 30px; font-size: 19px; color: #ccc; background: rgba(0,0,0,0.5); padding: 10px 24px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.15);">
            Total any 2025 sencer: <strong>3.997.443</strong> creueristes i <strong>892</strong> creuers
        </div>
    </div>
`, bgSlide1, '0.68');

// ==========================================
// SLIDE 2: COMPARATIVA MES A MES (GRÀFIC)
// ==========================================
const maxShipMonth = 140;
const renderMonthBars = (m) => {
    const h26 = Math.round((m.s26 / maxShipMonth) * 340);
    const h25 = Math.round((m.s25 / maxShipMonth) * 340);
    const isUp = m.diffPct.startsWith('+');
    const badgeColor = isUp ? '#dc3545' : (m.diffPct === '0%' ? '#888' : '#28a745');

    return `
        <div style="display: flex; flex-direction: column; align-items: center; width: 84px;">
            <div style="font-size: 15px; font-weight: bold; color: ${badgeColor}; margin-bottom: 8px; text-shadow: 0 1px 3px rgba(0,0,0,0.8);">${m.diffPct}</div>
            
            <div style="display: flex; align-items: flex-end; gap: 6px; height: 350px; justify-content: center; width: 100%; border-bottom: 2px solid rgba(255,255,255,0.4); padding-bottom: 2px;">
                <!-- 2026 Bar (Red) -->
                <div style="display: flex; flex-direction: column; align-items: center; width: 36px;">
                    <span style="font-size: 15px; font-weight: bold; color: #fff; margin-bottom: 4px; text-shadow: 0 2px 4px #000;">${m.s26}</span>
                    <div style="width: 100%; height: ${h26}px; background: linear-gradient(180deg, #ff4d5e, #dc3545); border-radius: 6px 6px 0 0; box-shadow: 0 0 10px rgba(220,53,69,0.5);"></div>
                </div>
                <!-- 2025 Bar (Grey) -->
                <div style="display: flex; flex-direction: column; align-items: center; width: 36px;">
                    <span style="font-size: 15px; color: #bbb; margin-bottom: 4px; text-shadow: 0 2px 4px #000;">${m.s25}</span>
                    <div style="width: 100%; height: ${h25}px; background: rgba(255,255,255,0.35); border-radius: 6px 6px 0 0;"></div>
                </div>
            </div>

            <div class="title-font" style="font-size: 22px; font-weight: bold; color: #ffffff; margin-top: 12px; letter-spacing: 1px;">
                ${m.name}
            </div>
        </div>
    `;
};

const slide2 = htmlWrapper(`
    <div class="content" style="justify-content: space-between; padding-top: 30px; padding-bottom: 40px;">
        <div>
            <h1 class="title-font text-shadow" style="font-size: 58px; text-align: center; margin: 0 0 10px 0; color: #ffffff; letter-spacing: 2px;">
                CREUERS MES A MES
            </h1>
            <div style="text-align: center; font-size: 24px; color: #ddd; margin-bottom: 25px;">
                Evolució comparativa dels mesos tancats (Gener – Octubre)
            </div>

            <!-- Legend -->
            <div style="display: flex; justify-content: center; gap: 40px; margin-bottom: 20px;">
                <div style="display: flex; align-items: center; gap: 10px; font-size: 22px; font-weight: bold;">
                    <div style="width: 22px; height: 22px; background: #dc3545; border-radius: 4px;"></div>
                    <span>2026 (Total Gen-Oct: 804)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; font-size: 22px; color: #bbb;">
                    <div style="width: 22px; height: 22px; background: rgba(255,255,255,0.35); border-radius: 4px;"></div>
                    <span>2025 (Total Gen-Oct: 774)</span>
                </div>
            </div>
        </div>

        <!-- Bars Container -->
        <div style="display: flex; justify-content: space-between; align-items: flex-end; width: 100%; background: rgba(10, 10, 15, 0.75); border: 2px solid rgba(255,255,255,0.18); backdrop-filter: blur(8px); padding: 30px 24px 20px 24px; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.6);">
            ${stats.monthly.map(renderMonthBars).join('')}
        </div>

        <div style="text-align: center; font-size: 21px; color: #ccc; margin-top: 15px;">
            Increment global acumulat de creuers entre gener i octubre: <strong style="color: #dc3545;">+4%</strong>
        </div>
    </div>
`, bgSlide2, '0.72');

// ==========================================
// SLIDE 3: TOP NAVIERES DE L'ANY
// ==========================================
const maxCompPax = stats.topCompanies[0].pax;
const generateCompanyRow = (c, rank) => {
    return `
        <div style="margin-bottom: 22px; background: rgba(10, 10, 15, 0.78); border: 1.5px solid rgba(255,255,255,0.2); backdrop-filter: blur(8px); padding: 18px 26px; border-radius: 14px; border-left: 7px solid #dc3545; box-shadow: 0 8px 24px rgba(0,0,0,0.6);">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px;">
                <div class="title-font text-shadow" style="font-size: 36px; font-weight: bold; color: #fff;">
                    <span style="color: #dc3545; margin-right: 10px;">#${rank}</span>${c.name}
                    <span style="font-size: 22px; color: #aaa; font-weight: normal; margin-left: 14px;">(${c.ships} escales)</span>
                </div>
                <div class="highlight text-shadow" style="font-size: 36px; font-weight: bold;">${fmtNum(c.pax)} <span style="font-size: 22px; color: #ddd; font-weight: normal;">places</span></div>
            </div>
            <div style="background: rgba(255,255,255,0.12); width: 100%; height: 22px; border-radius: 11px; overflow: hidden; padding: 2px;">
                <div style="width: ${c.percent}%; background: linear-gradient(90deg, #dc3545, #ff5c6d); height: 100%; border-radius: 9px; box-shadow: 0 0 12px rgba(220,53,69,0.5);"></div>
            </div>
        </div>
    `;
};

const slide3 = htmlWrapper(`
    <div class="content" style="justify-content: center; padding-top: 25px;">
        <h1 class="title-font text-shadow" style="font-size: 64px; text-align: center; margin-bottom: 10px; margin-top: 0; color: #ffffff; letter-spacing: 2px;">TOP NAVIERES 2026</h1>
        <div style="text-align: center; font-size: 24px; color: #ddd; margin-bottom: 35px;">
            Lideratge absolut en nombre d'escales i capacitat de passatgers
        </div>
        <div style="width: 100%; margin: 0 auto;">
            ${stats.topCompanies.map((c, i) => generateCompanyRow(c, i + 1)).join('')}
        </div>
        <div style="margin-top: 15px; text-align: center; font-size: 20px; color: #ccc;">
            * MSC i Costa representen conjuntament més del <strong>75% de les places totals</strong> arribades al Port.
        </div>
    </div>
`, bgSlide3, '0.74');

// ==========================================
// SLIDE 4: CO2 ACUMULAT I IMPACTE TÒXIC
// ==========================================
const slide4 = htmlWrapper(`
    <div class="content" style="align-items: center; justify-content: center; text-align: center; padding-top: 40px;">
        <div class="title-font highlight text-shadow" style="font-size: 170px; line-height: 1; margin-bottom: 10px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.9));">
            ${fmtNum(stats.total_co2_2026)}
        </div>
        <div class="text-shadow" style="font-size: 54px; color: #ffffff; font-weight: bold; text-transform: uppercase; margin-bottom: 40px; letter-spacing: 2.5px;">
            TONES DE CO₂ ACUMULADES
        </div>
        
        <div style="display: flex; flex-direction: column; gap: 20px; width: 92%; margin: 0 auto;">
            <div style="background: rgba(10, 10, 15, 0.80); border: 2px solid rgba(255,255,255,0.25); border-radius: 16px; padding: 25px 35px; backdrop-filter: blur(8px); box-shadow: 0 10px 30px rgba(0,0,0,0.7);">
                <div style="font-size: 38px; color: #eee; line-height: 1.4;">
                    Equivalent a l'emissió de <span style="color: #ffffff; font-weight: bold; text-decoration: underline; text-decoration-color: #dc3545;">~${fmtNum(stats.cars_eq_year)} cotxes</span> circulant durant tot un any
                </div>
            </div>

            <div style="display: flex; gap: 20px; justify-content: center;">
                <div style="flex: 1; background: rgba(10, 10, 15, 0.70); border: 1.5px solid rgba(255,255,255,0.2); border-radius: 14px; padding: 18px 24px;">
                    <div style="font-size: 20px; color: #aaa; text-transform: uppercase;">Emissions 2026 (Acumulat)</div>
                    <div style="display: flex; align-items: baseline; justify-content: center; gap: 12px; margin-top: 5px;">
                        <div class="title-font" style="font-size: 44px; color: #dc3545; font-weight: bold;">${fmtNum(stats.total_co2_2026)} T</div>
                        <div style="background: rgba(220, 53, 69, 0.25); border: 1px solid #dc3545; color: #ff6b6b; padding: 2px 10px; border-radius: 20px; font-size: 18px; font-weight: bold;">${stats.co2_diff_pct} vs 2025</div>
                    </div>
                </div>
                <div style="flex: 1; background: rgba(10, 10, 15, 0.70); border: 1.5px solid rgba(255,255,255,0.2); border-radius: 14px; padding: 18px 24px;">
                    <div style="font-size: 20px; color: #aaa; text-transform: uppercase;">Emissions 2025 (Mateix període)</div>
                    <div class="title-font" style="font-size: 44px; color: #bbb; font-weight: bold; margin-top: 5px;">${fmtNum(stats.total_co2_2025)} T</div>
                </div>
            </div>
        </div>

        <div style="margin-top: 30px; font-size: 18px; color: #bbb;">
            * Càlcul estimat a partir del Tonatge Brut Real (GT) de les ${stats.total_ships_2026} escales registrades al Port de Barcelona el 2026.
        </div>
    </div>
`, bgSlide4, '0.66');

// Output preview HTML files
fs.writeFileSync(path.join(__dirname, 'preview_annual_slide1.html'), slide1);
fs.writeFileSync(path.join(__dirname, 'preview_annual_slide2.html'), slide2);
fs.writeFileSync(path.join(__dirname, 'preview_annual_slide3.html'), slide3);
fs.writeFileSync(path.join(__dirname, 'preview_annual_slide4.html'), slide4);

console.log('Annual slides generated successfully:');
console.log('- preview_annual_slide1.html');
console.log('- preview_annual_slide2.html');
console.log('- preview_annual_slide3.html');
console.log('- preview_annual_slide4.html');
