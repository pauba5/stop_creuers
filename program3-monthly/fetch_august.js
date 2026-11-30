import { supabase } from '../lib/supabase.js';

const firstDay = '2026-08-01';
const lastDay = '2026-08-31';

const { data, error } = await supabase
    .from('cruises')
    .select('*')
    .gte('arrival_date', firstDay)
    .lte('arrival_date', lastDay);

if (error) { console.error(error); process.exit(1); }

// Top ships (unique by name, sorted by capacity)
const uniqueShips = new Map();
data.forEach(c => {
    if (!uniqueShips.has(c.ship_name) || uniqueShips.get(c.ship_name).capacity < c.capacity) {
        uniqueShips.set(c.ship_name, c);
    }
});
const topShips = Array.from(uniqueShips.values())
    .sort((a, b) => (b.capacity || 0) - (a.capacity || 0))
    .slice(0, 5);

// Top companies
const companyTotals = {};
data.forEach(c => {
    const comp = c.company || 'Desconeguda';
    if (!companyTotals[comp]) companyTotals[comp] = { ships: 0, capacity: 0 };
    companyTotals[comp].ships++;
    companyTotals[comp].capacity += (c.capacity || 0);
});
const topCompanies = Object.entries(companyTotals)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.capacity - a.capacity)
    .slice(0, 5);

// Summary stats
const totalShips = data.length;
const totalPassengers = data.reduce((s, c) => s + (c.capacity || 0), 0);
const totalCO2 = data.reduce((s, c) => s + (Number(c.co2_emissions_estimate) || 0), 0);

console.log('\n=== AGOST 2026 ===');
console.log(`Total entrades: ${totalShips}`);
console.log(`Total passatgers: ${totalPassengers.toLocaleString('es-ES')}`);
console.log(`Total CO2 (t): ${Math.round(totalCO2).toLocaleString('es-ES')}`);
console.log('\n--- TOP 5 VAIXELLS (per capacitat) ---');
topShips.forEach((s, i) => console.log(`${i+1}. ${s.ship_name} — ${(s.capacity||0).toLocaleString('es-ES')} pax | ${s.company}`));
console.log('\n--- TOP 5 EMPRESES (per capacitat total) ---');
topCompanies.forEach((c, i) => console.log(`${i+1}. ${c.name} — ${c.capacity.toLocaleString('es-ES')} pax | ${c.ships} entrades`));
