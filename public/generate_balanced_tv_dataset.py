import pandas as pd
import random

# Load your real dataset
df = pd.read_csv("jumia_tvhomecinema_with_category.csv")

# How many simulated items we want per category
counts = {
    "Soundbar": 200,
    "Speakers": 200,
    "Home Theater": 150,
    "TV Accessories": 120,
    "TV Receiver": 100,
    "Projector": 80
}

brands = {
    "Soundbar": ["JBL", "Sony", "LG", "Samsung", "Hisense"],
    "Speakers": ["JBL", "Zealot", "Anker", "Huawei", "Oraimo"],
    "Home Theater": ["Sony", "LG", "Samsung", "Panasonic"],
    "TV Accessories": ["Generic", "Oraimo", "Hisense", "Samsung"],
    "TV Receiver": ["Q-Sat", "Startimes", "Strong", "Canal+"],
    "Projector": ["Epson", "BenQ", "Acer", "ViewSonic"]
}

simulated_rows = []

for category, num_items in counts.items():
    for i in range(num_items):
        brand = random.choice(brands[category])
        price = random.randint(15000, 300000)

        # Generate product name by category
        if category == "Soundbar":
            name = f"{brand} Soundbar {random.randint(100, 600)}W"
        elif category == "Speakers":
            name = f"{brand} Bluetooth Speaker {random.randint(20, 100)}W"
        elif category == "Home Theater":
            name = f"{brand} Home Theater System {random.choice(['2.1', '5.1'])} {random.randint(200, 800)}W"
        elif category == "TV Accessories":
            name = f"{brand} TV Wall Mount {random.randint(32, 75)}\""
        elif category == "TV Receiver":
            name = f"{brand} Satellite Receiver FTA"
        elif category == "Projector":
            name = f"{brand} HD Projector {random.randint(2000, 5000)} Lumens"
        else:
            name = f"{brand} Product"

        simulated_rows.append({
            "Product Name": name,
            "Brand": brand,
            "Price": price,
            "category": category
        })

# Convert simulated items to DataFrame
df_sim = pd.DataFrame(simulated_rows)

# Merge real dataset + simulated dataset
df_final = pd.concat([df, df_sim], ignore_index=True)

# Save new dataset
df_final.to_csv("balanced_tv_dataset.csv", index=False)

print("Balanced dataset created: balanced_tv_dataset.csv")
print(df_final["category"].value_counts())
