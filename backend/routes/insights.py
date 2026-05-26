from flask import Blueprint, jsonify, request
from database.supabase_client import supabase

insights_bp = Blueprint('insights', __name__)

@insights_bp.route('/insights', methods=['POST'])
def get_insights():
    data = request.json or {}
    question = data.get("question", "").lower()
    
    response = supabase.table("receipts").select("*").execute()
    receipts = response.data

    if not receipts:
        return jsonify({"answer": "I don't have enough data to answer that yet. Please upload some receipts."})
        
    if "most" in question or "highest" in question:
        # Find category with highest spend
        category_totals = {}
        for r in receipts:
            for item in r.get("items", []):
                cat = item.get("category", "General")
                category_totals[cat] = category_totals.get(cat, 0) + item.get("price", 0)
        
        if category_totals:
            top_category = max(category_totals, key=category_totals.get)
            return jsonify({"answer": f"Your highest spending is in the {top_category} category, totaling ${category_totals[top_category]:.2f}."})
            
    if "behavior" in question or "persona" in question:
        personas = {}
        for r in receipts:
            persona = r.get("persona")
            if persona:
                personas[persona] = personas.get(persona, 0) + 1
        
        if personas:
            top_persona = max(personas, key=personas.get)
            return jsonify({"answer": f"Your dominant spending persona is '{top_persona}'. Keep monitoring your behavioral trends to stay aware of your habits."})
            
    if "impulse" in question or "habit" in question:
        high_score_count = sum(1 for r in receipts if r.get("behavior_score", 0) > 50)
        return jsonify({"answer": f"You have {high_score_count} purchases with significant behavioral drivers. Consider reviewing your convenience and late-night spending patterns."})
        
    return jsonify({
        "answer": "Based on your data, we are actively analyzing your behavioral spending patterns. Remember to stay mindful of convenience and reward-driven purchases!"
    })
