# compute_apriori_rules.py
import pandas as pd
import mysql.connector
from mlxtend.frequent_patterns import apriori, association_rules
from mlxtend.preprocessing import TransactionEncoder

# ---------- MySQL connection (update creds if different) ----------
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="IUGB",
    database="marketplace_analytics"
)
cursor = db.cursor(dictionary=True)

# ---------- Try to read category views from DB ----------
try:
    cursor.execute("SELECT session_id, category FROM category_views")
    rows = cursor.fetchall()
    if rows:
        df = pd.DataFrame(rows)
        print("Loaded category_views from DB, shape:", df.shape)
    else:
        df = None
except Exception as e:
    print("Error reading category_views:", e)
    df = None

# ---------- Fallback: use simulated_transactions.csv + product->category mapping ----------
if df is None or df.empty:
    try:
        trans = pd.read_csv("simulated_transactions.csv")  # session_id,product_id
        mapping = pd.read_csv("product_id_to_category.csv")  # must contain columns product_id, category
        # merge
        merged = trans.merge(mapping, left_on="product_id", right_on="product_id", how="left")
        # drop missing categories
        merged = merged.dropna(subset=["category"])
        df = merged[["session_id", "category"]]
        print("Loaded transactions + mapping, shape:", df.shape)
    except Exception as e:
        print("Could not load fallback CSVs:", e)
        raise SystemExit("No input dataset found. Provide category_views table or simulated_transactions.csv + product_id_to_category.csv")

# ---------- Build transactions: list of categories per session ----------
transactions = df.groupby("session_id")["category"].apply(list).tolist()
print("Number of sessions (transactions):", len(transactions))

# ---------- One-hot encode and run Apriori ----------
te = TransactionEncoder()
te_array = te.fit(transactions).transform(transactions)
basket = pd.DataFrame(te_array, columns=te.columns_)

# Use booleans
basket = basket.astype(bool)

# Choose support/confidence thresholds suitable to your data
min_support = 0.02   # 2% default — adjust lower if you have lots of sessions
min_confidence = 0.2

frequent = apriori(basket, min_support=min_support, use_colnames=True)
print("Frequent itemsets found:", len(frequent))

# Keep itemsets length >= 2 (useful for rules)
if not frequent.empty:
    frequent["length"] = frequent["itemsets"].apply(lambda x: len(x))
    frequent_pairs = frequent[frequent["length"] >= 2]
else:
    frequent_pairs = frequent

if frequent_pairs.empty:
    print("No frequent itemsets of length >=2 found. Lower min_support or verify data.")
else:
    rules = association_rules(frequent_pairs, metric="confidence", min_threshold=min_confidence)
    if rules.empty:
        print("No rules found. Try lowering min_confidence.")
    else:
        # Simplify antecedents/consequents to comma-separated strings
        rules['antecedent_str'] = rules['antecedents'].apply(lambda s: ','.join(sorted(list(s))))
        rules['consequent_str'] = rules['consequents'].apply(lambda s: ','.join(sorted(list(s))))
        # Save to MySQL (replace existing)
        cursor.execute("DELETE FROM apriori_rules")
        db.commit()

        insert_sql = """
            INSERT INTO apriori_rules (antecedent, consequent, support, confidence, lift)
            VALUES (%s, %s, %s, %s, %s)
        """
        for _, r in rules.iterrows():
            cursor.execute(insert_sql, (
                r['antecedent_str'],
                r['consequent_str'],
                float(r['support']),
                float(r['confidence']),
                float(r['lift'])
            ))
        db.commit()
        print(f"Saved {len(rules)} rules to apriori_rules table.")
