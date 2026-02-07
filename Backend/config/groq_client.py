import os
import requests
import json
import re

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MODEL_NAME = "llama-3.1-8b-instant"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"


def extract_json(text: str):
    """
    Extract first valid JSON object from model output.
    Handles cases where model adds extra text.
    """
    text = text.strip()

    # if already clean JSON
    try:
        return json.loads(text)
    except:
        pass

    # extract JSON object using regex
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        candidate = match.group(0).strip()
        try:
            return json.loads(candidate)
        except:
            return None

    return None


def ask_groq_json(prompt: str):
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You must return ONLY valid JSON object. "
                    "Do not wrap in markdown. Do not add explanations. "
                    "No extra text outside JSON."
                )
            },
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.7
    }

    response = requests.post(GROQ_URL, headers=headers, json=payload)

    if response.status_code != 200:
        return {"error": f"Groq API error {response.status_code}", "raw": response.text}

    data = response.json()
    text = data["choices"][0]["message"]["content"].strip()

    parsed = extract_json(text)

    if parsed is None:
        return {"error": "Groq returned invalid JSON", "raw": text}

    return parsed
