import urllib.request
import urllib.parse
import json
import time
import sys

system_prompt = "You are a professional financial advisor assistant for an app called FinGuide."
user_input = "Explain the financial concept of 'What is a Stock?' to a Beginner investor."

print("Testing Pollinations AI:")
models = ["openai", "mistral", "llama"]

for model in models:
    for method in ["POST", "GET"]:
        try:
            if method == "POST":
                url = "https://text.pollinations.ai/"
                data = {
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_input}
                    ],
                    "model": model
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(data).encode("utf-8"),
                    headers={
                        "Content-Type": "application/json",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
                    },
                    method="POST"
                )
            else:
                encoded_prompt = urllib.parse.quote(user_input)
                encoded_system = urllib.parse.quote(system_prompt)
                url = f"https://text.pollinations.ai/{encoded_prompt}?system={encoded_system}&model={model}"
                req = urllib.request.Request(
                    url,
                    headers={
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
                    },
                    method="GET"
                )
            
            print(f"Trying Pollinations AI (model={model}, method={method})...")
            with urllib.request.urlopen(req, timeout=12) as response:
                res_text = response.read().decode("utf-8")
                if res_text and len(res_text.strip()) > 5:
                    print(f"SUCCESS with {model} ({method})!")
                    print("Response preview:", res_text.strip()[:150])
                    sys.exit(0)
        except Exception as e:
            print(f"FAILED with {model} ({method}): {e}")
            time.sleep(0.3)

print("All models failed!")
