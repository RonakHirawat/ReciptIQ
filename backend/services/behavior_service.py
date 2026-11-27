import datetime


def user_spend(receipt):
    """The user's own share of a receipt; falls back to the full total only when no share is recorded."""
    share = receipt.get("user_share")
    if share is None:
        share = receipt.get("total_amount")
    return share or 0


def analyze_behavior(current_receipt, past_receipts):
    """
    Analyzes behavior based on the current receipt and historical receipts.
    Replaces the old impulse detection.
    """
    signals = []
    score = 0
    
    # 1. Behavioral Memory & 2. Dynamic Behavioral Scoring
    try:
        dt_str = current_receipt.get("date", datetime.datetime.utcnow().isoformat())
        dt = datetime.datetime.fromisoformat(dt_str.replace("Z", "").split(".")[0])
        hour = dt.hour
        is_weekend = dt.weekday() >= 5
    except Exception:
        hour = 12
        is_weekend = False
        
    items = current_receipt.get("items", [])
    # Full bill: used for item-mix ratios (item prices are for the whole bill)
    total_amount = current_receipt.get("total_amount", sum(item.get("price", 0) for item in items))
    # What the user actually paid: used for every "how much did you spend" comparison
    my_spend = user_spend(current_receipt)

    # Calculate averages from past (user's share, not the whole group bill)
    past_totals = [user_spend(r) for r in past_receipts]
    avg_spend = sum(past_totals) / len(past_totals) if past_totals else 0
    
    # Analyze current items
    convenience_keywords = ["coffee", "latte", "snack", "burger", "pizza", "delivery", "drink", "beverage", "combo", "food", "dining", "cafe"]
    convenience_spend = sum(item.get("price", 0) for item in items if any(k in item.get("name", "").lower() or k in item.get("category", "").lower() for k in convenience_keywords))
    
    is_late_night = hour >= 22 or hour <= 4
    is_convenience_heavy = convenience_spend > (total_amount * 0.4) and total_amount > 0
    
    if is_late_night:
        signals.append("Late-night purchase")
        score += 15
        
    if is_weekend and is_convenience_heavy:
        signals.append("Weekend non-essential purchase")
        score += 10
        
    if avg_spend > 0 and my_spend > avg_spend * 3:
        signals.append("Spending 3x above normal")
        score += 25
        
    if is_convenience_heavy:
        signals.append("Convenience spending trend")
        score += 20
        
    past_hours = []
    for r in past_receipts:
        try:
            r_dt = datetime.datetime.fromisoformat(r.get("date", "").replace("Z", "").split(".")[0])
            past_hours.append(r_dt.hour)
        except:
            pass
            
    if past_hours:
        avg_hour = sum(past_hours) / len(past_hours)
        if abs(avg_hour - hour) > 6 and my_spend > avg_spend:
            signals.append("Sudden behavior deviation")
            score += 30
            
    behavior_score = min(100, score)
    
    # 3. Spending Persona Detection
    persona = "Rational Planner"
    if is_convenience_heavy and is_late_night:
        persona = "Comfort Spender"
    elif is_convenience_heavy:
        persona = "Convenience Buyer"
    elif behavior_score > 60:
        persona = "Dopamine Shopper"
    elif len(items) >= 3 and any(i.get("price", 0) > (avg_spend if avg_spend > 0 else 50) for i in items):
        persona = "Reward Spender"
    elif current_receipt.get("is_group_expense"):
        persona = "Social Spender"
        
    # 4. Behavioral Drift
    drift_insights = []
    if past_receipts:
        past_late_night = sum(1 for h in past_hours if h >= 22 or h <= 4)
        if is_late_night and past_late_night > 0 and (past_late_night / len(past_receipts)) < 0.2:
            drift_insights.append("Late-night spending has been increasing recently.")
            
        past_convenience = 0
        for r in past_receipts:
            r_items = r.get("items", [])
            c_spend = sum(i.get("price", 0) for i in r_items if any(k in i.get("name", "").lower() or k in i.get("category", "").lower() for k in convenience_keywords))
            if c_spend > 0:
                past_convenience += 1
                
        if is_convenience_heavy and past_convenience > 0 and (past_convenience / len(past_receipts)) < 0.2:
            drift_insights.append("Your dependence on convenience spending is rising.")

    # 5. Reality Check Engine
    reality_check = ""
    if avg_spend > 0 and my_spend > avg_spend * 3:
        ratio = round(my_spend / avg_spend, 1)
        reality_check = f"This purchase is {ratio}x higher than your usual spending."
    elif is_weekend and past_receipts:
        weekend_past = sum(1 for r in past_receipts if datetime.datetime.fromisoformat(r.get("date", datetime.datetime.utcnow().isoformat()).replace("Z", "").split(".")[0]).weekday() >= 5)
        if weekend_past / len(past_receipts) < 0.2:
            reality_check = "You typically avoid shopping on weekends."
        
    # 6. AI Reflection Layer
    reflection = "You are maintaining a balanced approach to spending."
    if is_convenience_heavy and is_late_night:
        reflection = "Your recent purchases suggest convenience is becoming more important during evening hours."
    elif behavior_score > 50 and not past_receipts:
        reflection = "You tend to reward yourself with non-essential purchases."
    elif behavior_score > 70:
        reflection = "You might be experiencing a burst of dopamine-driven shopping. Take a moment to reflect."
        
    return {
        "behavior_score": behavior_score,
        "persona": persona,
        "behavior_signals": signals,
        "behavior_summary": f"{persona}: {reflection}",
        "reality_check": reality_check,
        "drift_insights": drift_insights,
        "reflection": reflection
    }
