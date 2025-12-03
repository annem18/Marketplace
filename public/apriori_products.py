import pandas as pd
from mlxtend.frequent_patterns import apriori, association_rules

df = pd.read_csv("simulated_transactions.csv")

basket = df.pivot_table(index="session_id",
                        columns="product_id",
                        aggfunc=lambda x: 1,
                        fill_value=0)

basket = basket.astype(bool)

frequent = apriori(basket, min_support=0.0005, use_colnames=True)

print("Frequent itemsets found:", len(frequent))

rules = association_rules(frequent, metric="confidence", min_threshold=0.005)

rules = rules.sort_values("lift", ascending=False)

print("=== TOP RULES ===")
print(rules.head(20))

rules.to_csv("apriori_rules.csv", index=False)
print("Rules saved to apriori_rules.csv")
