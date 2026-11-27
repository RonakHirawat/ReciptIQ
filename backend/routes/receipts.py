from flask import Blueprint, jsonify
from database.supabase_client import supabase
from services.analysis_service import (
    calculate_health_score,
    generate_behavior_insights,
    generate_narrative,
    generate_reality_checks
)

receipts_bp = Blueprint('receipts', __name__)

@receipts_bp.route('/receipts', methods=['GET'])
def get_receipts():
    # Newest first: the frontend and the narrative treat receipts[0] as latest
    response = supabase.table("receipts").select("*").order("date", desc=True).execute()
    receipts = response.data or []
    health = calculate_health_score(receipts)
    insights = generate_behavior_insights(receipts)
    narrative = generate_narrative(receipts)
    checks = generate_reality_checks(receipts)
    
    category_totals = {}
    for r in receipts:
        for item in r.get("items", []):
            cat = item.get("category", "General")
            category_totals[cat] = category_totals.get(cat, 0) + item.get("price", 0)
            
    return jsonify({
        "receipts": receipts,
        "financial_health": health,
        "category_totals": category_totals,
        "insights": insights,
        "narrative": narrative,
        "reality_checks": checks
    })
