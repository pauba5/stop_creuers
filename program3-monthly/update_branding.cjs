const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, 'templates');
const slides = ['slide1.html', 'slide2.html', 'slide3.html', 'slide4.html'];

const replacements = [
    { from: /<style>[\s\S]*?<\/style>/, to: `<style>
        @import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=PT+Sans:wght@400;700&display=swap');
        body { font-family: 'PT Sans', sans-serif; background-color: #f8f9fa; color: #212529; width: 1080px; height: 1080px; display: flex; flex-direction: column; padding: 5rem; }
        h1, h2, h3, .font-bold, .title-font { font-family: 'Josefin Sans', sans-serif; }
        .bg-slate-800 { background-color: white !important; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
        .text-white { color: #212529 !important; }
        .text-gray-300 { color: #6c757d !important; }
        .text-gray-400 { color: #dc3545 !important; font-weight: bold; } /* Red for subtitles */
        .highlight { color: #dc3545 !important; } /* Red */
        .text-rose-400 { color: #dc3545 !important; }
        .border-slate-700 { border-color: #dee2e6 !important; }
        .text-sky-400 { color: #007bff !important; } /* Blue */
        .bg-sky-500 { background-color: #007bff !important; }
        .text-emerald-400 { color: #28a745 !important; }
        .bg-slate-800\\/50 { background-color: white !important; }
    </style>` }
];

slides.forEach(slide => {
    let file = path.join(templatesDir, slide);
    let html = fs.readFileSync(file, 'utf8');
    
    // Replace styles block completely
    html = html.replace(/<style>[\s\S]*?<\/style>/, replacements[0].to);
    
    if (slide === 'slide1.html' || slide === 'slide4.html') {
        html = html.replace('padding: 5rem; }', 'padding: 5rem; justify-content: center; align-items: center; text-align: center; }');
    }
    
    fs.writeFileSync(file, html);
});
