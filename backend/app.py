from flask import Flask, jsonify
from routes.scan import scan_bp
from routes.receipts import receipts_bp
from routes.insights import insights_bp
from routes.split import split_bp
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Register Blueprints
app.register_blueprint(scan_bp, url_prefix='/api')
app.register_blueprint(receipts_bp, url_prefix='/api')
app.register_blueprint(insights_bp, url_prefix='/api')
app.register_blueprint(split_bp, url_prefix='/api')

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"message": "Backend running"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
