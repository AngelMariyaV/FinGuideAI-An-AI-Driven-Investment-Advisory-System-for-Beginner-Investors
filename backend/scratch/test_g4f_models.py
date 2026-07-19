import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import g4f

print("g4f version:", g4f.version)

models = ["gpt-4o", "gpt-4", "llama-3-8b", "llama-3-70b", "meta-llama-3-70b-instruct"]

for model in models:
    try:
        print(f"Testing model: {model}")
        response = g4f.ChatCompletion.create(
            model=model,
            messages=[
                {"role": "user", "content": "Explain equity in 10 words."}
            ],
            timeout=5 # test if timeout parameter is accepted
        )
        print(f"Success for {model}: {response}")
    except Exception as e:
        print(f"Failed for {model}: {e}")
    print("----------------------------------------")
