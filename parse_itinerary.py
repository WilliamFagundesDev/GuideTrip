import os
import json
import shutil
import datetime
import openpyxl

# Define coordinates map
COORDS = {
    # Rome
    "Napoleon Hotel": [12.503916, 41.893808],
    "Roma Termini": [12.5020, 41.9014],
    "Chegada em Roma": [12.5020, 41.9014],
    "Trattoria Vecchia Roma": [12.5042, 41.8906],
    "Saída do hotel": [12.5041, 41.8955],
    "Coliseu": [12.4922, 41.8902],
    "Palatino": [12.4886, 41.8880],
    "Fórum Romano": [12.4853, 41.8925],
    "Lanche rápido": [12.4862, 41.8915],
    "Fontana Di Trevi": [12.4833, 41.9009],
    "Pantheon": [12.4769, 41.8986],
    "Piazza Navona": [12.4731, 41.8989],
    "Sair para jantar": [12.4730, 41.8980],
    "Vaticano": [12.4536, 41.9067],
    "Museus do Vaticano": [12.4536, 41.9067],
    "Capela Sistina": [12.4536, 41.9067],
    "Voltar para o TREM": [12.5020, 41.9014],
    "Almoço": [12.5020, 41.9015],
    "Mercato Centrale de Roma": [12.5020, 41.9015],
    "Basílica de Santa Maria Maggiore": [12.4985, 41.8976],
    "Basílica de São Pedro": [12.4539, 41.9022],
    "Andar Pelo Vaticano": [12.4539, 41.9022],
    "Jogo do Brasil": [12.5041, 41.9016],
    "Pompeia": [14.4849, 40.7462],
    "Passeio bate e volta Pompeia": [14.4849, 40.7462],

    # Florence
    "Hotel Delle Nazioni": [11.245823, 43.777166],
    "Firenze Santa Maria Novella": [11.2479, 43.7792],
    "Translado": [11.2479, 43.7792],
    "Basilica di Santa Maria Novella": [11.2494, 43.7746],
    "Basílica de S. Lourenço": [11.2539, 43.7749],
    "Mercato Centrale Firenze": [11.2532, 43.7765],
    "Torre de Pisa": [10.3966, 43.7228],
    "Pisa": [10.3966, 43.7228],
    "Catedral de Santa Maria del Fiore": [11.2560, 43.7731],
    "Galleria degli Uffizi": [11.2556, 43.7678],
    "Il Ricettario": [11.2547, 43.7686],
    "Ponte Vecchio": [11.2532, 43.7680],

    # Venice
    "Hotel Antiche Figure": [12.321996, 45.440279],
    "Veneza Santa Lucia": [12.3211, 45.4411],
    "Gondola + Chiesa di San Simeon Piccolo": [12.3216, 45.4411],
    "Basílica de Santa Maria Gloriosa dei Frari": [12.3267, 45.4381],
    "Campo San Polo": [12.3303, 45.4373],
    "Ponte Rialto": [12.3359, 45.4380],
    "Palácio Ducal": [12.3404, 45.4338],
    "Basílica de São Marcos": [12.3397, 45.4345],
    "Campanário de São Marcos": [12.3389, 45.4343],
    "Calle Larga XXII Marzo": [12.3361, 45.4336],
    "Osteria al Cicheto": [12.3228, 45.4428],

    # Milan
    "iQ Hotel Milano": [9.201266, 45.484229],
    "Milano Centrale": [9.2047, 45.4859],
    "Porta Nuova Shopping District": [9.1895, 45.4847],
    "Duomo di Milano e Piazza del Duomo": [9.1919, 45.4641],
    "Galeria Vittorio Emanuele II": [9.1899, 45.4659],
    "Teatro alla Scala": [9.1897, 45.4674],
    "Gastronomia Yamamoto": [9.1908, 45.4616],
    "Castello Sforzesco": [9.1793, 45.4705],
    "Santa Maria delle Grazie": [9.1708, 45.4660],

    # St. Moritz
    "Hotel San Gian": [9.834476, 46.484692],
    "St. Moritz Station": [9.8458, 46.4983],
    "Tirano": [10.1742, 46.2158],
    "Alp Grüm": [10.0296, 46.3725],
    "Bäckerei & Confiserie Hanselmann": [9.8398, 46.4975],

    # Zurich & Lucerne
    "Hotel Marta": [8.544597, 47.375929],
    "Zürich Hauptbahnhof": [8.5402, 47.3778],
    "Lindt Home of Chocolate Museum": [8.5532, 47.3190],
    "Grindelwald": [8.0336, 46.6242],
    "Lucerna": [8.3089, 47.0502],
    "Cruzeiro": [8.3103, 47.0494],
    "Zürich": [8.5417, 47.3769],
}

def get_coords(attraction, city):
    if not attraction:
        return COORDS.get(city, [12.4964, 41.9028]) # default to city center
    
    # Try direct mapping
    for key, val in COORDS.items():
        if key.lower() in attraction.lower():
            return val
    
    # Try fuzzy city matches
    if city and city.lower() in COORDS:
        return COORDS[city.lower()]
        
    return [12.4964, 41.9028] # Fallback to Rome center

def get_type(attraction, obs):
    text = f"{(attraction or '')} {(obs or '')}".lower()
    if "hotel" in text or "hospedagem" in text:
        return "hotel"
    if any(k in text for k in ["trem", "estação", "stazione", "translado", "passagem"]):
        return "train_station"
    if any(k in text for k in ["jantar", "almoço", "lanche", "trattoria", "osteria", "café", "confiserie", "gastronomia"]):
        return "food"
    return "attraction"

def main():
    wb = openpyxl.load_workbook("Gemini Europa 2026.xlsx")
    ws = wb.active

    itinerary = []
    # Columns: Lugar, Dia, Horario, Atração, OBS
    headers = [cell.value for cell in ws[1]]
    
    for row in list(ws.iter_rows(min_row=2)):
        vals = [cell.value for cell in row]
        if not any(vals):
            continue
        
        city = vals[0]
        day_val = vals[1]
        time_val = vals[2]
        attraction = vals[3]
        obs = vals[4]
        
        # Format Date
        date_str = ""
        if isinstance(day_val, datetime.datetime):
            date_str = day_val.strftime("%Y-%m-%d")
        elif isinstance(day_val, str):
            date_str = day_val.split()[0]
            
        # Format Time
        time_str = "Dia Todo"
        if isinstance(time_val, datetime.time):
            time_str = time_val.strftime("%H:%M")
        elif isinstance(time_val, str):
            time_str = time_val
        elif time_val is None:
            time_str = ""
            
        coords = get_coords(attraction, city)
        evt_type = get_type(attraction, obs)
        
        itinerary.append({
            "city": city or "Viagem",
            "date": date_str,
            "time": time_str,
            "attraction": attraction or "Translado / Lazer",
            "obs": obs or "",
            "coords": coords,
            "type": evt_type
        })
        
    # Write to src/assets/roteiro.json
    os.makedirs("src/assets", exist_ok=True)
    with open("src/assets/roteiro.json", "w", encoding="utf-8") as f:
        json.dump(itinerary, f, indent=2, ensure_ascii=False)
    print("Escreveu roteiro.json com sucesso!")

    # Copy files from ticket folders to public/documents
    doc_folders = {
        "Aéreo": "Aereo",
        "Hospedagem": "Hospedagem",
        "Passeios": "Passeios",
        "Seguro": "Seguro",
        "Trem": "Trem"
    }
    
    catalog = {}
    
    for src_dir, dest_dir in doc_folders.items():
        dest_path = os.path.join("public", "documents", dest_dir)
        os.makedirs(dest_path, exist_ok=True)
        catalog[dest_dir] = []
        
        if os.path.exists(src_dir):
            for file_name in os.listdir(src_dir):
                if file_name.lower().endswith(".pdf"):
                    src_file = os.path.join(src_dir, file_name)
                    dest_file = os.path.join(dest_path, file_name)
                    shutil.copy2(src_file, dest_file)
                    catalog[dest_dir].append({
                        "name": file_name,
                        "url": f"documents/{dest_dir}/{file_name}"
                    })
                    print(f"Copiou {file_name} para {dest_file}")
                    
    # Write documents catalog to public/documents/catalog.json
    with open(os.path.join("public", "documents", "catalog.json"), "w", encoding="utf-8") as f:
        json.dump(catalog, f, indent=2, ensure_ascii=False)
    print("Escreveu catalog.json com sucesso!")

if __name__ == "__main__":
    main()
