from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import re
from utils import predict

app = Flask(__name__)
CORS(app)

def extract_features(text, attachments):
    """
    Extracts 7 features for the model:
    1. Sensitive Words (password, otp, bank, verify, login)
    2. Urgency (urgent, immediately, action required)
    3. Suspicious Links (count of http:// vs https://)
    4. Financial Keywords (payment, transfer, invoice, billing)
    5. Generic Greeting (Dear User, Valued Customer)
    6. Attachment Risk (.zip, .exe, .scr, .js)
    7. Attachment Count
    """
    text_lower = text.lower()
    
    # 1. Sensitive Words
    f1 = 1 if any(w in text_lower for w in ["password", "otp", "bank", "verify", "login"]) else 0
    
    # 2. Urgency
    f2 = 1 if any(w in text_lower for w in ["urgent", "immediately", "action required", "within"]) else 0
    
    # 3. Suspicious Links
    f3 = len(re.findall(r'http://', text_lower))
    
    # 4. Financial Keywords
    f4 = 1 if any(w in text_lower for w in ["payment", "transfer", "invoice", "billing", "account"]) else 0
    
    # 5. Generic Greeting
    f5 = 1 if any(w in text_lower for w in ["dear user", "valued customer", "dear customer", "dear client"]) else 0
    
    # 6. Attachment Risk
    risk_exts = [".zip", ".exe", ".scr", ".js", ".vbs", ".bat"]
    f6 = 1 if any(any(att.lower().endswith(ext) for ext in risk_exts) for att in attachments) else 0
    
    # 7. Attachment Count
    f7 = len(attachments)
    
    return [f1, f2, f3, f4, f5, f6, f7]

def generate_summary(text):
    """Generates a simple summary by taking the first sentence or first 100 chars."""
    if not text:
        return "Empty message"
    
    # Take the first sentence or first 120 characters
    summary = text.split('.')[0] if '.' in text else text
    if len(summary) > 120:
        summary = summary[:117] + "..."
    
    return summary.strip()

@app.route("/scan", methods=["POST"])
def scan():
    data = request.json
    text = data.get("text", "")
    attachments = data.get("attachments", [])

    features = extract_features(text, attachments)
    prediction = predict(features)
    summary = generate_summary(text)

    # Convert "Malware" to "malicious" for frontend compatibility
    result = "malicious" if prediction == "Malware" else "safe"

    return jsonify({
        "result": result,
        "summary": summary,
        "score": sum(features)
    })

if __name__ == "__main__":
    app.run(port=5000)