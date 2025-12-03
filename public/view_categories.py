import pandas as pd

# Load your categorized CSV
df = pd.read_csv("jumia_tvhomecinema_with_category.csv")

# Make sure category column exists
if "category" not in df.columns:
    raise Exception("No 'category' column found in your CSV.")

# Show unique categories
print("=== Unique Categories Found ===")
print(df["category"].unique())

# Show count of products per category
print("\n=== Category Counts ===")
print(df["category"].value_counts())

# Show first rows with category
print("\n=== Sample Rows ===")
print(df[["Product Name", "category"]].head(10))
