import g4f
import re
import os
import json
import urllib.request
from ml.mock_responses import generate_fallback_financial_response

def call_gemini_api(api_key, system_prompt, user_input):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    headers = {
        "Content-Type": "application/json"
    }
    
    data = {
        "contents": [
            {
                "parts": [
                    {"text": f"{system_prompt}\nUser request: {user_input}"}
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 800,
        }
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(data).encode("utf-8"),
        headers=headers,
        method="POST"
    )
    
    with urllib.request.urlopen(req, timeout=6) as response:
        res = json.loads(response.read().decode("utf-8"))
        if 'candidates' in res and len(res['candidates']) > 0:
            candidate = res['candidates'][0]
            if 'content' in candidate and 'parts' in candidate['content'] and len(candidate['content']['parts']) > 0:
                return candidate['content']['parts'][0]['text'].strip()
        raise ValueError("Invalid Gemini response structure")

def call_pollinations_api(system_prompt, user_input):
    import urllib.parse
    import time
    
    encoded_prompt = urllib.parse.quote(user_input)
    encoded_system = urllib.parse.quote(system_prompt)
    
    # Try different models on pollinations in case one is down/rate-limited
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
                            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                        },
                        method="POST"
                    )
                else:
                    url = f"https://text.pollinations.ai/{encoded_prompt}?system={encoded_system}&model={model}"
                    req = urllib.request.Request(
                        url,
                        headers={
                            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                        },
                        method="GET"
                    )
                
                print(f"Trying Pollinations AI (model={model}, method={method})...")
                with urllib.request.urlopen(req, timeout=12) as response:
                    res_text = response.read().decode("utf-8")
                    if res_text and len(res_text.strip()) > 5:
                        return res_text.strip()
            except Exception as e:
                print(f"Pollinations AI {model} ({method}) failed: {e}")
                time.sleep(0.3)
                
    raise ValueError("All Pollinations AI models and methods failed")

def get_chatbot_response(user_input):
    system_prompt = (
        "You are a professional financial advisor assistant for an app called FinGuide. "
        "IMPORTANT: YOU MUST RESPOND ONLY IN ENGLISH. "
        "You provide accurate, helpful, and concise financial advice. "
        "If the user asks something completely unrelated to finance, investments, or economics, "
        "kindly redirect them back to financial topics. Answer the following user query in English:\n\n"
    )

    # 1. Try Gemini API first if configured
    gemini_key = os.environ.get('GEMINI_API_KEY')
    if gemini_key and gemini_key.strip() and gemini_key.strip() != "YOUR_API_KEY_HERE":
        try:
            print("Attempting to query Gemini API...")
            response = call_gemini_api(gemini_key.strip(), system_prompt, user_input)
            if response and len(response) > 5:
                return response
        except Exception as e:
            print(f"Gemini API call failed: {e}")

    # 2. Try g4f automatic provider selection (Primary free fallback - very robust)
    try:
        print("Attempting to query g4f (gpt-4) with automatic provider selection...")
        response = g4f.ChatCompletion.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input}
            ],
            timeout=12
        )
        if response and isinstance(response, str) and len(response.strip()) > 10:
            if not any(char in response for char in ["该ip", "限流", "请求过多", "访问"]):
                print("g4f (gpt-4) auto-selection succeeded.")
                return response.strip()
    except Exception as e:
        print(f"g4f (gpt-4) auto-selection failed: {e}")

    try:
        print("Attempting to query g4f (gpt-3.5-turbo) with automatic provider selection...")
        response = g4f.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input}
            ],
            timeout=12
        )
        if response and isinstance(response, str) and len(response.strip()) > 10:
            if not any(char in response for char in ["该ip", "限流", "请求过多", "访问"]):
                print("g4f (gpt-3.5-turbo) auto-selection succeeded.")
                return response.strip()
    except Exception as e:
        print(f"g4f (gpt-3.5-turbo) auto-selection failed: {e}")

    try:
        print("Attempting to query g4f (default model)...")
        response = g4f.ChatCompletion.create(
            model=g4f.models.default,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input}
            ],
            timeout=12
        )
        if response and isinstance(response, str) and len(response.strip()) > 10:
            if not any(char in response for char in ["该ip", "限流", "请求过多", "访问"]):
                print("g4f (default model) auto-selection succeeded.")
                return response.strip()
    except Exception as e:
        print(f"g4f (default model) auto-selection failed: {e}")

    # 3. Try Pollinations AI (Secondary keyless free fallback)
    try:
        response = call_pollinations_api(system_prompt, user_input)
        if response and len(response) > 5:
            return response
    except Exception as e:
        print(f"Pollinations AI call failed: {e}")

    # 4. Ultimate Fallback: Return a high-quality mock financial explanation instead of an error message!
    print("Falling back to local high-quality mock response...")
    actual_query = user_input
    actual_level = 'Intermediate'
    
    # Check if this is an educational concept prompt and extract the topic
    match = re.search(r'concept of "(.*?)"', user_input, re.IGNORECASE)
    if match:
        actual_query = match.group(1)
        
    # Extract the level if present in the prompt
    level_match = re.search(r'to a (Beginner|Intermediate|Advanced) investor', user_input, re.IGNORECASE)
    if level_match:
        actual_level = level_match.group(1)
        
    return generate_fallback_financial_response(actual_query, actual_level)

