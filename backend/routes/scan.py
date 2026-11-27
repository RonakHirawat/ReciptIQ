from flask import Blueprint, jsonify, request
from database.supabase_client import supabase
from services.analysis_service import extract_items, extract_total, analyze_receipt_context
from services.behavior_service import analyze_behavior
from services.ocr_service import extract_text
from datetime import datetime
import uuid
import logging

logger = logging.getLogger(__name__)

scan_bp = Blueprint('scan', __name__)


@scan_bp.route('/scan', methods=['POST'])
def scan_receipt():
    # ------------------------------------------------------------------
    # 1. OCR Parse Mode – a receipt image was uploaded
    # ------------------------------------------------------------------
    if 'file' in request.files:
        file = request.files['file']

        raw_text = extract_text(file)

        # Log the raw OCR output so you can verify extraction in the Flask console
        logger.info("=== RAW OCR TEXT ===")
        logger.info(raw_text)
        print("=== RAW OCR TEXT ===")
        print(raw_text)
        print("====================")

        items = extract_items(raw_text)
        total_amount = extract_total(raw_text)
        
        # Guess whether it's a shared expense. Each item keeps the category
        # assigned by the classifier in extract_items; the receipt-level
        # category is only returned as a suggestion.
        context = analyze_receipt_context(items)

        print(f"[scan] items={items}  total={total_amount}  context={context}")

        # If OCR yielded nothing useful, return a clear fallback message
        if not items and total_amount == 0:
            return jsonify({
                "items": [],
                "total_amount": 0,
                "message": "OCR failed, please enter manually"
            }), 200

        # Compute total from items if the text total wasn't found
        if total_amount == 0 and items:
            total_amount = round(sum(item["price"] for item in items), 2)

        return jsonify({
            "message": "File parsed successfully",
            "items": items,
            "total_amount": total_amount,
            "suggested_is_group": context["suggested_is_group"],
            "suggested_category": context["suggested_category"]
        }), 200

    # ------------------------------------------------------------------
    # 2. Final Submission Mode – JSON payload with confirmed items
    # ------------------------------------------------------------------
    data = request.json or {}
    items = data.get("items", [])
    total_amount = data.get(
        "total_amount", sum(item.get("price", 0) for item in items)
    )
    source = data.get("source", "unknown")
    date_str = data.get("date", datetime.utcnow().isoformat() + "Z")

    processed_items = []
    for item in items:
        processed_items.append({
            "name": item.get("name"),
            "price": item.get("price"),
            "category": item.get("category", "General"),
        })

    is_group_expense = data.get("is_group_expense", False)
    user_share = data.get("user_share")
    if user_share is None:
        user_share = total_amount
    split_type = data.get("split_type", "none")

    temp_receipt = {
        "date": date_str,
        "items": processed_items,
        "total_amount": total_amount,
        "user_share": user_share,
        "is_group_expense": is_group_expense
    }
    
    try:
        response = supabase.table("receipts").select("*").execute()
        past_receipts = response.data or []
    except Exception:
        past_receipts = []
        
    behavior_results = analyze_behavior(temp_receipt, past_receipts)

    receipt = {
        "id": data.get("id", str(uuid.uuid4())),
        "total_amount": total_amount,
        "user_share": user_share,
        "is_group_expense": is_group_expense,
        "split_type": split_type,
        "date": date_str,
        "items": processed_items,
        "source": source,
        "behavior_score": behavior_results["behavior_score"],
        "persona": behavior_results["persona"],
        "behavior_signals": behavior_results["behavior_signals"],
        "behavior_summary": behavior_results["behavior_summary"]
    }

    # Build insert payload using only columns that exist in the Supabase schema
    supabase_payload = {
        "id": receipt["id"],
        "total_amount": receipt["total_amount"],
        "user_share": receipt["user_share"],
        "is_group_expense": receipt["is_group_expense"],
        "date": receipt["date"],
        "items": receipt["items"],
        "behavior_score": receipt["behavior_score"],
        "persona": receipt["persona"],
        "behavior_signals": receipt["behavior_signals"],
        "behavior_summary": receipt["behavior_summary"]
    }
    print("Inserted receipt:", supabase_payload)
    supabase.table("receipts").insert(supabase_payload).execute()

    return jsonify({
        "message": "Receipt saved and processed successfully",
        "receipt": receipt,
    }), 200