import pandas as pd
import random
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules
import mysql.connector

# Load categories
df = pd.read_csv("balanced_tv_dataset.csv")

categories = df["category"].unique().tolist()

# ---------------------------------------
# SMART TRANSACTION GENERATOR
# ---------------------------------------

pair_rules = [
    ("TV", "Soundbar"),
    ("TV", "Home Theater"),
    ("TV", "TV Accessories"),
    ("Soundbar", "TV"),
    ("Projector", "TV Accessories"),
    ("Home Theater", "Speakers"),
    ("Speakers", "Home Theater"),
    ("TV Receiver", "TV"),
]

transactions = []

for _ in range(4000):
    t = []

    # Choose 1 main category randomly
    main = random.choice(categories)
    t.append(main)

    # Add 1–2 related categories (based on realistic pairs)
    related = [r for l, r in pair_rules if l == main]

    if related:
        t.append(random.choice(related))

    # Sometimes add a random extra category (low probability)
    if random.random() < 0.25:
        extra = random.choice(categories)
        if extra not in t:
            t.append(extra)

    transactions.append(t)

# ---------------------------------------
# ENCODE TRANSACTIONS
# ---------------------------------------

te = TransactionEncoder()
basket = pd.DataFrame(
    te.fit(transactions).transform(transactions),
    columns=te.columns_
)

# ---------------------------------------
# RUN APRIORI
# ---------------------------------------

frequent = apriori(basket, min_support=0.01, use_colnames=True)
rules = association_rules(frequent, metric="confidence", min_threshold=0.2)

rules["antecedent"] = rules["antecedents"].apply(lambda x: list(x)[0])
rules["consequent"] = rules["consequents"].apply(lambda x: list(x)[0])

rules = rules[["antecedent", "consequent", "support", "confidence", "lift"]]

print("\n=== GENERATED RULES ===")
print(rules)

# ---------------------------------------
# SAVE TO MYSQL
# ---------------------------------------

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="IUGB",
    database="marketplace_analytics"
)
cursor = db.cursor()

cursor.execute("DELETE FROM apriori_rules")

sql = """
INSERT INTO apriori_rules
(antecedent, consequent, support, confidence, lift)
VALUES (%s, %s, %s, %s, %s)
"""

for _, row in rules.iterrows():
    cursor.execute(sql, tuple(row))

db.commit()
print("\n✔ Apriori rules inserted into database!")
