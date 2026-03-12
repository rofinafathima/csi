import json
import numpy as np

# load json model
with open("model.json","r") as f:
    model_data = json.load(f)

# example prediction function
def predict(features):

    weights = np.array(model_data["weights"])
    bias = model_data["bias"]

    score = np.dot(features, weights) + bias

    if score > 0.5:
        return "Malware"
    else:
        return "Safe"