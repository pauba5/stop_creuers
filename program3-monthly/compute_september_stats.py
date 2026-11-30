import pandas as pd
import json

df = pd.read_csv('/Users/pauba/.gemini/antigravity/scratch/stopcreuers-dashboard/data/output/dades_completes.csv', sep=';')
df['arrival_date'] = pd.to_datetime(df['arrival_date'])

curr = df[(df['arrival_date'].dt.year == 2026) & (df['arrival_date'].dt.month == 9)]

# Official Port de Barcelona monthly passenger figures
official_2026 = {
    1: 136856, 2: 111147, 3: 216773, 4: 338025,
    5: 503401, 6: 466386, 7: 529466, 8: 542869, 9: 447041
}

official_2025 = {
    1: 111054, 2: 92360, 3: 147890, 4: 402225,
    5: 492158, 6: 446267, 7: 453131, 8: 488584, 9: 445948
}

pax_sep_2026_official = official_2026[9]
pax_sep_2025_official = official_2025[9]
month_pct = ((pax_sep_2026_official - pax_sep_2025_official) / pax_sep_2025_official) * 100

ytd_2026_official = sum(official_2026.values())  # 3,291,964
ytd_2025_official = sum(official_2025.values())  # 3,079,617
ytd_pct = ((ytd_2026_official - ytd_2025_official) / ytd_2025_official) * 100  # +6.895% -> +6.9%

stats = {
    'total_pax': pax_sep_2026_official,
    'total_ships': len(curr),
    'ytd_pax_curr': ytd_2026_official,
    'ytd_pax_prev': ytd_2025_official,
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

with open('/Users/pauba/.gemini/antigravity/scratch/port-bcn-creuers/program3-monthly/september_stats.json', 'w') as f:
    json.dump(stats, f, indent=2)

print("Computed corrected September stats:")
print(f"YTD 2026: {ytd_2026_official}")
print(f"YTD 2025: {ytd_2025_official}")
print(f"YTD Growth: {ytd_pct:+.2f}%")
