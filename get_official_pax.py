import urllib.request
import csv

url_2026 = "https://opendata.portdebarcelona.cat/ca/dataset/4165236c-3275-402e-9d98-593e36fb0ef6/resource/f6eb73f9-2301-4f2e-b7e8-7da77842b197/download/trafic_passatgers_2026.csv"
url_2025 = "https://opendata.portdebarcelona.cat/ca/dataset/4165236c-3275-402e-9d98-593e36fb0ef6/resource/da7e18b6-e25b-447d-885c-04475e90b6e3/download/trafic_passatgers_2025.csv"

def get_monthly(url):
    req = urllib.request.urlopen(url)
    lines = [l.decode('utf-8') for l in req.readlines()]
    reader = csv.DictReader(lines)
    
    monthly_pax = {}
    for row in reader:
        ship_type = row.get("ESC Tipus vaixell DESC", "")
        # Only cruises! (Code 16 is Passatge/Cruises, 15 is Ferries)
        if "Passatge" in ship_type:
            month_id = row.get("MAN Mes Servei ID") # Format YYYYMM
            pax = float(row.get("MAN PAR Passatgers", 0))
            monthly_pax[month_id] = monthly_pax.get(month_id, 0) + pax
    return monthly_pax

p2026 = get_monthly(url_2026)
p2025 = get_monthly(url_2025)

print("2026 Pax by month:")
for k in sorted(p2026.keys()):
    print(f"{k}: {p2026[k]}")

print("\n2025 Pax by month:")
for k in sorted(p2025.keys()):
    print(f"{k}: {p2025[k]}")
