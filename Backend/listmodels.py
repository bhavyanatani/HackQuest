import os
import requests

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
URL = "https://api.groq.com/openai/v1/models"

headers = {
    "Authorization": f"Bearer {GROQ_API_KEY}"
}

res = requests.get(URL, headers=headers)

print("STATUS:", res.status_code)
print(res.text)
