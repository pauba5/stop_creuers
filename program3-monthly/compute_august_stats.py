import pandas as pd
import json

official_2026 = {
    1: 136856.0, 2: 111147.0, 3: 216773.0, 4: 338025.0, 
    5: 503401.0, 6: 466386.0, 7: 529466.0, 8: 541721.0
}
official_2025 = {
    1: 111054.0, 2: 92360.0, 3: 147890.0, 4: 402225.0, 
    5: 492158.0, 6: 446267.0, 7: 453131.0, 8: 488584.0
}

august_pax_official = official_2026[8]
august_pax_2025 = official_2025[8]
month_pct_official = ((august_pax_official - august_pax_2025) / august_pax_2025) * 100

ytd_2026_official = sum(official_2026.values())
ytd_2025_official = sum(official_2025.values())
ytd_pct_official = ((ytd_2026_official - ytd_2025_official) / ytd_2025_official) * 100

df = pd.read_csv('/Users/pauba/.gemini/antigravity/scratch/stopcreuers-dashboard/data/output/dades_completes.csv', sep=';')
df['arrival_date'] = pd.to_datetime(df['arrival_date'])
curr = df[(df['arrival_date'].dt.year == 2026) & (df['arrival_date'].dt.month == 8)]

stats = {
    'total_pax': int(august_pax_official),
    'total_ships': len(curr),
    'ytd_pax_curr': int(ytd_2026_official),
    'ytd_pax_prev': int(ytd_2025_official),
    'total_co2': int(curr['co2_emissions_estimate'].sum()),
    'ytd_pct': ytd_pct_official,
    'month_pct': month_pct_official
}

top_ships = curr.groupby('ship_name').agg({'capacity': 'max', 'company': 'first'}).sort_values('capacity', ascending=False).head(3)
stats['top_ships'] = top_ships.reset_index().to_dict('records')

top_comp = curr.groupby('company')['capacity'].sum().sort_values(ascending=False).head(4)
stats['top_companies'] = [{'name': k if pd.notna(k) else 'Desconeguda', 'pax': int(v)} for k, v in top_comp.items()]

with open('/Users/pauba/.gemini/antigravity/scratch/port-bcn-creuers/program3-monthly/august_stats.json', 'w') as f:
    json.dump(stats, f, indent=2)

print("Computed August stats with month vs month")
