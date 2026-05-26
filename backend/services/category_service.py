import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# Initialize the model at module load so it's only loaded once
print("Loading NLP model for category classification (this may take a few seconds on first run)...")
# Using all-MiniLM-L6-v2 as requested for fast, robust embeddings
_model = SentenceTransformer('all-MiniLM-L6-v2')

# Define target categories and keywords that represent them
CATEGORIES = {
    "Groceries": [
        "milk", "bread", "cheese", "eggs", "vegetables", "fruit", 
        "grocery", "snack", "rice", "meat", "chicken", "cereal"
    ],
    "Food & Dining": [
        "coffee", "restaurant", "burger", "pizza", "lunch", "dinner", 
        "beverage", "latte", "cafe", "mcdonalds", "starbucks", "subway"
    ],
    "Transport": [
        "uber", "taxi", "train", "bus", "fuel", "petrol", "parking", 
        "transit", "flight", "cab", "lyft", "gas"
    ],
    "Shopping": [
        "clothing", "shoes", "electronics", "amazon", "mall", "store", 
        "apparel", "retail", "shirt", "jeans"
    ],
    "Health": [
        "pharmacy", "medicine", "hospital", "clinic", "doctor", 
        "health", "dental", "gym", "workout", "fitness", "pills"
    ],
    "Entertainment": [
        "movie", "cinema", "ticket", "game", "concert", "netflix", 
        "music", "event", "spotify", "hulu", "theater"
    ]
}

# Precompute embeddings for all categories
_category_embeddings = {}
for category, keywords in CATEGORIES.items():
    # Combine the keywords into a single descriptive string
    category_text = f"{category} " + " ".join(keywords)
    _category_embeddings[category] = _model.encode(category_text)

def classify_category(item_name: str) -> str:
    """
    Classifies an item name into one of the predefined semantic categories.
    Uses sentence-transformers to find the closest matching category by cosine similarity.
    """
    if not item_name or not item_name.strip():
        return "General"
    
    # 1. Embed the item name
    item_emb = _model.encode(item_name.strip())
    
    # 2. Compute similarity against precomputed category embeddings
    max_sim = -1.0
    best_category = "General"
    
    # Ensure item_emb is a 2D array for cosine_similarity
    item_emb_2d = np.array(item_emb).reshape(1, -1)
    
    for category, cat_emb in _category_embeddings.items():
        cat_emb_2d = np.array(cat_emb).reshape(1, -1)
        sim = cosine_similarity(item_emb_2d, cat_emb_2d)[0][0]
        
        if sim > max_sim:
            max_sim = sim
            best_category = category
            
    # If the max similarity is extremely low, it might be truly unknown, but 
    # since we want to remove the general fallback and categorize everything,
    # we return the best match regardless.
    # A small threshold could be added if needed: if max_sim < 0.1: return "Other"
    
    return best_category
