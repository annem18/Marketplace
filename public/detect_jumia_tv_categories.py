import pandas as pd

# ------------------------------------------
# ADVANCED CATEGORY DETECTION FUNCTION
# ------------------------------------------
def detect_category(name):
    name = str(name).lower()

    # --------------- TV ----------------
    if any(x in name for x in [
        "tv", "television", "smart tv", "oled", "qled", "uhd", "fhd", "4k", "lcd"
    ]):
        return "TV"
    if any(x in name for x in ["inch", '"']) and any(b in name for b in [
        "samsung", "lg", "tcl", "hisense", "sony"
    ]):
        return "TV"

    # --------------- Soundbars ----------------
    if "soundbar" in name or "sound bar" in name:
        return "Soundbar"
    if name.startswith("jbl sb") or name.startswith("sony ht-s"):
        return "Soundbar"
    if "sb" in name and any(w in name for w in ["120", "150", "300", "500"]):
        return "Soundbar"

    # --------------- Home Theater ----------------
    if "home theater" in name or "home cinema" in name:
        return "Home Theater"
    if any(x in name for x in ["5.1", "7.1"]) and any(b in name for b in [
        "sony", "lg", "samsung", "panasonic", "philips"
    ]):
        return "Home Theater"
    if name.startswith("sony ht-") and "s" not in name.split()[1]:
        return "Home Theater"

    # --------------- Speakers ----------------
    if any(x in name for x in [
        "speaker", "subwoofer", "woofer", "party", "hifi", "xboom"
    ]):
        return "Speakers"
    if name.startswith(("jbl", "anker", "oraimo", "zealot")) and any(x in name for x in ["w", "bass", "bt"]):
        return "Speakers"

    # --------------- Projectors ----------------
    if any(x in name for x in [
        "projector", "projecteur", "projection"
    ]):
        return "Projector"
    if name.startswith(("epson", "benq", "nec", "acer")):
        return "Projector"

    # --------------- TV Receivers ----------------
    if any(x in name for x in [
        "decoder", "satellite", "receiver", "fta", "free to air"
    ]):
        return "TV Receiver"
    if name.startswith(("strong", "q-sat", "startimes")):
        return "TV Receiver"

    # --------------- TV Accessories ----------------
    if any(x in name for x in [
        "wall mount", "mount", "bracket", "stand", "remote", "antenna", "hdmi"
    ]):
        return "TV Accessories"

    # DEFAULT
    return "Other"


# ------------------------------------------
# LOAD CSV
# ------------------------------------------
df = pd.read_csv("jumia_tvhomecinema.csv")

# Ensure column exists
if "Product Name" not in df.columns:
    raise Exception("CSV must contain 'Product Name' column.")

# Apply detection
df["category"] = df["Product Name"].apply(detect_category)

df.to_csv("jumia_tvhomecinema_with_category.csv", index=False)

print("🎉 Updated categories saved to jumia_tvhomecinema_with_category.csv")
print(df["category"].value_counts())
print(df.head())
