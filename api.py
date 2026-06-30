from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import pickle

app = Flask(__name__)
CORS(app)

model_nb = pickle.load(open("naive_bayes_model.pkl", "rb"))
model_dt = pickle.load(open("decision_tree_model.pkl", "rb"))
feature_columns = pickle.load(open("feature_columns.pkl", "rb"))

# ==========================
# HALAMAN WEBSITE
# ==========================
@app.route("/")
def home():
    return send_from_directory("app", "index.html")

@app.route("/dashboard")
def dashboard():
    return send_from_directory("app/pages", "dashboard.html")

@app.route("/about")
def about():
    return send_from_directory("app/pages", "about.html")

# ==========================
# FILE CSS & JS
# ==========================
@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory("app", filename)

@app.route("/pages/<path:filename>")
def pages(filename):
    return send_from_directory("app/pages", filename)

# ==========================
# API PREDIKSI
# ==========================
@app.route("/predict", methods=["POST"])
def predict_churn():
    data = request.json
    row = {
        "SeniorCitizen": data["seniorCitizen"],
        "tenure": data["tenure"],
        "MonthlyCharges": data["monthlyCharges"],
        "TotalCharges": data["totalCharges"],
        "gender_Male": 1 if data["gender"] == 1 else 0,
        "Partner_Yes": 1 if data["partner"] == 1 else 0,
        "Dependents_Yes": 1 if data["dependents"] == 1 else 0,
        "PhoneService_Yes": 1 if data["phoneService"] == 1 else 0,
        "MultipleLines_No phone service": 1 if data["multipleLines"] == 2 else 0,
        "MultipleLines_Yes": 1 if data["multipleLines"] == 1 else 0,
        "InternetService_Fiber optic": 1 if data["internetService"] == 1 else 0,
        "InternetService_No": 1 if data["internetService"] == 2 else 0,
        "OnlineSecurity_No internet service": 1 if data["onlineSecurity"] == 2 else 0,
        "OnlineSecurity_Yes": 1 if data["onlineSecurity"] == 1 else 0,
        "OnlineBackup_No internet service": 1 if data["onlineBackup"] == 2 else 0,
        "OnlineBackup_Yes": 1 if data["onlineBackup"] == 1 else 0,
        "DeviceProtection_No internet service": 1 if data["deviceProtection"] == 2 else 0,
        "DeviceProtection_Yes": 1 if data["deviceProtection"] == 1 else 0,
        "TechSupport_No internet service": 1 if data["techSupport"] == 2 else 0,
        "TechSupport_Yes": 1 if data["techSupport"] == 1 else 0,
        "StreamingTV_No internet service": 1 if data["streamingTV"] == 2 else 0,
        "StreamingTV_Yes": 1 if data["streamingTV"] == 1 else 0,
        "StreamingMovies_No internet service": 1 if data["streamingMovies"] == 2 else 0,
        "StreamingMovies_Yes": 1 if data["streamingMovies"] == 1 else 0,
        "Contract_One year": 1 if data["contract"] == 1 else 0,
        "Contract_Two year": 1 if data["contract"] == 2 else 0,
        "PaperlessBilling_Yes": 1 if data["paperlessBilling"] == 1 else 0,
        "PaymentMethod_Credit card (automatic)": 1 if data["paymentMethod"] == 1 else 0,
        "PaymentMethod_Electronic check": 1 if data["paymentMethod"] == 2 else 0,
        "PaymentMethod_Mailed check": 1 if data["paymentMethod"] == 3 else 0,
    }

    df = pd.DataFrame([row])
    df = df.reindex(columns=feature_columns, fill_value=0)

    pred_dt = model_dt.predict(df)[0]
    prob_dt = model_dt.predict_proba(df)[0][1]

    pred_nb = model_nb.predict(df)[0]
    prob_nb = model_nb.predict_proba(df)[0][1]

    avg_prob = (prob_dt + prob_nb) / 2
    final_pred = 1 if avg_prob >= 0.5 else 0

    return jsonify({
        "prediction": final_pred,
        "probability": float(avg_prob),
        "probability_dt": float(prob_dt),
        "probability_nb": float(prob_nb)
    })

if __name__ == "__main__":
    app.run(debug=True)