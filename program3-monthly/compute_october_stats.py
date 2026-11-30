import pandas as pd
import json

df = pd.read_csv('/Users/pauba/.gemini/antigravity/scratch/stopcreuers-dashboard/data/output/dades_completes.csv', sep=';')
df['arrival_date'] = pd.to_datetime(df['arrival_date'])

curr = df[(df['arrival_date'].dt.year == 2026) & (df['arrival_date'].dt.month == 10)]
prev = df[(df['arrival_date'].dt.year == 2025) & (df['arrival_date'].dt.month == 10)]

oct_pax = int(curr['capacity'].sum())
oct_prev_pax = int(prev['capacity'].sum())
month_pct = ((oct_pax - oct_prev_pax) / oct_prev_pax) * 100

# Hybrid official Jan-Sep + October estimate
# Jan-Sep 2026 official: 3,291,964
# Jan-Sep 2025 official: 3,079,617 + Oct 2025 official: 487,841 = 3,567,458
ytd_pax_curr = 3291964 + oct_pax
ytd_pax_prev = 3567458
ytd_pct = ((ytd_pax_curr - ytd_pax_prev) / ytd_pax_prev) * 100

stats = {
    'total_pax': oct_pax,
    'total_ships': len(curr),
    'ytd_pax_curr': ytd_pax_curr,
    'ytd_pax_prev': ytd_pax_prev,
    'total_co2': int(curr['co2_emissions_estimate'].sum()),
    'ytd_pct': ytd_pct,
    'month_pct': month_pct
}

# Top 3 megaships unique by name
top_ships = curr.groupby('ship_name').agg({'capacity': 'max', 'company': 'first'}).sort_values('capacity', ascending=False).head(3)
stats['top_ships'] = top_ships.reset_index().to_dict('records')

# Top companies
top_comp = curr.groupby('company')['capacity'].sum().sort_values(ascending=False)
stats['top_companies'] = [{'name': k if pd.notna(k) else 'Desconeguda', 'pax': int(v)} for k, v in top_comp.items() if 'Altres' not in str(k)][:4]

output_path = '/Users/pauba/.gemini/antigravity/scratch/port-bcn-creuers/program3-monthly/october_stats.json'
with open(output_path, 'w') as f:
    json.dump(stats, f, indent=2)

print("Computed complete October stats:")
print(json.dumps(stats, indent=2))
