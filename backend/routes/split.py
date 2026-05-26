from flask import Blueprint, jsonify, request
from database.supabase_client import supabase

split_bp = Blueprint('split', __name__)

@split_bp.route('/split', methods=['POST'])
def split_expense():
    data = request.json or {}
    receipt_id = data.get("receipt_id")
    user_share = data.get("user_share")
    split_type = data.get("split_type")
    
    if not receipt_id or user_share is None:
        return jsonify({"error": "Missing receipt_id or user_share"}), 400
        
    response = supabase.table("receipts").update({
        "user_share": user_share,
        "is_group_expense": True,
        "split_type": split_type
    }).eq("id", receipt_id).execute()
    
    if response.data:
        return jsonify({
            "message": "Receipt updated with split data",
            "receipt": response.data[0]
        })
            
    return jsonify({"error": "Receipt not found"}), 404
