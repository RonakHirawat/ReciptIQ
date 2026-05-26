import re
import os
from datetime import datetime
from thefuzz import fuzz
from services.category_service import classify_category

# ---------------------------------------------------------------------------
# (Impulse Detection logic has been removed and replaced by behavior_service)
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# OCR HELPERS
# ---------------------------------------------------------------------------
_TOTAL_KEYWORDS = {
    "total", "amount", "grand", "subtotal",
    "balance", "sum", "net", "payable", "due"
}

_SKIP_ITEM_KEYWORDS = _TOTAL_KEYWORDS | {
    "tax", "vat", "gst", "tip", "change", "cash",
    "card", "receipt", "invoice", "date", "time",
    "phone", "tel", "store", "address",
    "ph", "mob", "gstin", "cin", "fssai", "no.", "no:",
    "thank", "bill"
}

_PRICE_RE = re.compile(
    r"(?:[₹$€£]\s*)?(\d{1,6})\s*$"
)

def _parse_amount(s):
    try:
        return float(re.sub(r"[^\d]", "", s))
    except:
        return 0.0

# ---------------------------------------------------------------------------
# TOTAL EXTRACTION (FIXED FOR UI + OCR)
# ---------------------------------------------------------------------------
def extract_total(text):
    final_candidates = []

    for line in text.splitlines():
        line = line.strip()
        lower = line.lower()

        if "total" not in lower:
            continue

        nums = re.findall(r"\d+", line)

        cleaned = []
        for num in nums:
            val = int(num)

            # remove garbage
            if val > 10000:
                continue

            # fix OCR merge
            if val > 500:
                val = val % 1000

            cleaned.append(val)

        if cleaned:
            print("DEBUG LINE:", line)
            print("CLEANED:", cleaned)

            # 🔥 KEY FIX → pick SMALLEST
            final_candidates.append(min(cleaned))

    if final_candidates:
        return final_candidates[-1]

    return 0
# # def extract_total(text):
#     bill_candidates = []
#     other_candidates = []

#     for line in text.splitlines():
#         line = line.strip()
#         lower = line.lower()

#         nums = re.findall(r"\d+", line)
#         cleaned = []

#         for num in nums:
#             val = int(num)

#             # remove garbage
#             if val > 5000:
#                 continue

#             # fix OCR merge
#             if val > 500:
#                 val = val % 1000

#             cleaned.append(val)

#         if not cleaned:
#             continue

#         # 🔥 PRIORITY: "Total Bill" or "Payable"
#         if "total bill" in lower or "payable" in lower:
#             bill_candidates.append(cleaned[-1])

#         elif "total" in lower:
#             other_candidates.append(cleaned[-1])

#     # 🔥 first priority
#     if bill_candidates:
#         return bill_candidates[-1]

#     # fallback
#     if other_candidates:
#         return other_candidates[-1]

#     return 0
# ---------------------------------------------------------------------------
# ITEM EXTRACTION (FIXED FOR UI SCREENSHOTS)
# ---------------------------------------------------------------------------
def extract_items(text):
    items = []

    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue

        lower = line.lower()

        if any(k in lower for k in _SKIP_ITEM_KEYWORDS):
            continue

        match = _PRICE_RE.search(line)
        if not match:
            continue

        raw = match.group(1)

        # Skip long codes (invoice / phone)
        if len(raw) >= 5:
            continue

        price = _parse_amount(raw)

        # Fix OCR merged values (232 → 32)
        if price > 200:
            price = price % 100

        if not (1 <= price <= 200):
            continue

        name = line[:match.start()].strip()
        name = re.sub(r"[^a-zA-Z0-9 &'\-/]", "", name).strip()

        if len(name) < 2:
            continue

        items.append({
            "name": name,
            "price": round(price, 2),
            "category": classify_category(name)
        })

    # -------------------------------
    # REMOVE DUPLICATES (Fuzzy Match)
    # -------------------------------
    unique = []

    for item in items:
        is_dup = False
        for u in unique:
            # If price matches and names are very similar
            if item["price"] == u["price"]:
                similarity = fuzz.partial_ratio(item["name"].lower(), u["name"].lower())
                if similarity > 80:
                    is_dup = True
                    break
        
        if not is_dup:
            unique.append(item)

    return unique

# ---------------------------------------------------------------------------
# HEALTH SCORE (Based on Behavior)
# ---------------------------------------------------------------------------
def calculate_health_score(receipts):
    if not receipts:
        return {"score": 100, "grade": "A", "message": "No spending yet"}

    # Average behavior score across all receipts
    scores = [r.get("behavior_score", 0) for r in receipts if "behavior_score" in r]
    avg_behavior = sum(scores) / len(scores) if scores else 0
    
    # Lower behavior score is better (less impulsive/convenience driven)
    score = 100 - avg_behavior
    score = int(max(0, min(100, score)))

    if score >= 80:
        grade = "A"
    elif score >= 60:
        grade = "B"
    elif score >= 40:
        grade = "C"
    else:
        grade = "D"

    return {
        "score": score,
        "grade": grade,
        "behavior_score": round(avg_behavior, 1)
    }

# ---------------------------------------------------------------------------
# INSIGHTS
# ---------------------------------------------------------------------------
def generate_behavior_insights(receipts):
    insights = []

    if not receipts:
        return insights

    # Collect personas and drift insights from receipts
    personas = {}
    for r in receipts:
        persona = r.get("persona")
        if persona:
            personas[persona] = personas.get(persona, 0) + 1
            
        signals = r.get("behavior_signals", [])
        for sig in signals:
            if sig not in insights and len(insights) < 3:
                insights.append(f"Trend: {sig}")

    if personas:
        top_persona = max(personas, key=personas.get)
        insights.insert(0, f"Your dominant spending persona is '{top_persona}'.")

    category_totals = {}
    for r in receipts:
        for item in r.get("items", []):
            cat = item.get("category", "General")
            category_totals[cat] = category_totals.get(cat, 0) + item.get("price", 0)

    if category_totals:
        top = max(category_totals, key=category_totals.get)
        insights.append(f"You spend most on {top}.")

    return insights[:4]

# ---------------------------------------------------------------------------
# NARRATIVE
# ---------------------------------------------------------------------------
def generate_narrative(receipts):
    if not receipts:
        return "Start scanning receipts to unlock your behavioral insights."

    total = sum(r.get("total_amount", 0) for r in receipts)
    count = len(receipts)
    
    recent = receipts[-1] if receipts else {}
    persona = recent.get("persona", "Planner")
    reflection = recent.get("behavior_summary", "You are tracking your spending well.")

    return f"You recorded {count} receipts totaling ₹{total:.2f}. As a {persona}, {reflection}"

# ---------------------------------------------------------------------------
# REALITY CHECK
# ---------------------------------------------------------------------------
def generate_reality_checks(receipts):
    checks = []

    if not receipts:
        return checks
        
    recent = receipts[-1]
    
    # Basic check
    total = sum(r.get("total_amount", 0) for r in receipts)
    if total > 10000:
        checks.append("Total spending has exceeded ₹10,000.")
        
    # Behavioral check
    if recent.get("reality_check"):
        checks.append(recent["reality_check"])

    return checks

# ---------------------------------------------------------------------------
# RECEIPT CONTEXT AI ANALYSIS
# ---------------------------------------------------------------------------
def analyze_receipt_context(items):
    """
    Analyzes the list of extracted items to guess the category and 
    whether this purchase looks like a group/shared expense.
    """
    if not items:
        return {"suggested_is_group": False, "suggested_category": "General"}
        
    group_keywords = ["party", "combo", "family", "pack", "mixture", "chips", "snack", "pizza", "meal", "share", "namkeen"]
    food_keywords = ["coffee", "latte", "burger", "dal", "wafer", "choco", "biscuit", "water", "drink", "beverage"] + group_keywords
    
    snack_count = 0
    food_count = 0
    
    for item in items:
        name = item.get("name", "").lower()
        if any(k in name for k in group_keywords):
            snack_count += 1
        if any(k in name for k in food_keywords):
            food_count += 1
            
    total_items = len(items)
    
    is_group = False
    # If a lot of items were bought, or many party snacks, it's likely a shared expense
    if total_items >= 4 or snack_count >= 2:
        is_group = True
        
    category = "General"
    if food_count > 0:
        category = "Food & Dining"
        
    if snack_count > 0:
        category = "Groceries/Snacks"
        
    return {
        "suggested_is_group": is_group,
        "suggested_category": category
    }
