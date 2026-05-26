import pytesseract
from PIL import Image
import io
import os
import cv2
import numpy as np

# ---------------------------------------------------------------------------
# Tesseract path (Windows – UB Mannheim default install location)
# ---------------------------------------------------------------------------
_TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

if os.path.exists(_TESSERACT_PATH):
    pytesseract.pytesseract.tesseract_cmd = _TESSERACT_PATH


# ---------------------------------------------------------------------------
# OCR extraction with image preprocessing + multi-pass
# ---------------------------------------------------------------------------
def extract_text(file) -> str:
    """
    Accept an uploaded Flask file object.
    Applies grayscale + adaptive threshold preprocessing via OpenCV,
    runs two Tesseract passes (psm 6 + psm 4) and returns combined text.
    """
    try:
        # Reset file pointer in case it was already read
        file.seek(0)
        image_bytes = file.read()

        # Open with Pillow first (handles all formats: JPG, PNG, WEBP …)
        pil_image = Image.open(io.BytesIO(image_bytes))

        # Convert to numpy array for OpenCV
        img = np.array(pil_image.convert("RGB"))

        # OpenCV expects BGR
        img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)

        # Grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # Denoise
        gray = cv2.GaussianBlur(gray, (3, 3), 0)

        # Adaptive threshold — works well for receipts with uneven lighting
        thresh = cv2.adaptiveThreshold(
            gray, 255,
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY,
            11, 2
        )

        # Pass 1: thresholded image, uniform block (best for receipts)
        text1 = pytesseract.image_to_string(thresh, config="--oem 3 --psm 6")

        # Pass 2: grayscale image, assume single column
        text2 = pytesseract.image_to_string(gray, config="--oem 3 --psm 4")

        # Combine both passes so we get the best coverage
        combined = text1 + "\n" + text2

        print(f"[ocr_service] Extracted {len(combined)} chars from image")
        print("[OCR OUTPUT]\n", combined)

        return combined

    except Exception as e:
        print(f"[ocr_service] OCR extraction failed: {e}")
        return ""
