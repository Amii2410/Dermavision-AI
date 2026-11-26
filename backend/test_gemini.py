import os
import httpx

from pathlib import Path
from dotenv import load_dotenv


load_dotenv(
    Path(__file__).resolve().parent / ".env"
)

api_key = os.getenv("GEMINI_API_KEY")
model = os.getenv("GEMINI_MODEL")

if not api_key or not model:
    raise RuntimeError("Gemini configuration is missing")

url = (
    "https://generativelanguage.googleapis.com"
    f"/v1beta/models/{model}:generateContent"
)

payload = {
    "contents": [
        {
            "parts": [
                {
                    "text": (
                        "Explain what a skin lesion is "
                        "in three simple sentences."
                    )
                }
            ]
        }
    ],
    "generationConfig": {
        "temperature": 0.4,
        "maxOutputTokens": 1024
    }
}

response = httpx.post(
    url,
    headers={
        "x-goog-api-key": api_key,
        "Content-Type": "application/json"
    },
    json=payload,
    timeout=60
)

print("Gemini model:", model)
print("HTTP status:", response.status_code)

if response.status_code == 200:

    data = response.json()

    candidates = data.get("candidates", [])

    parts = (
        candidates[0].get("content", {}).get("parts", [])
        if candidates else []
    )

    answer = "\n".join(
        part["text"]
        for part in parts
        if "text" in part and not part.get("thought", False)
    )

    if answer.strip():

        print("\nGemini response:\n")
        print(answer)
        print("\nGemini API connection successful")

    else:

        print("Connected, but no text response received")

else:

    print("Gemini API request failed")
    print("Check model availability, API key and free-tier quota")