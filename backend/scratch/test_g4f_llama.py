import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import g4f

llama_models = ["llama_3_3_70b", "llama_3_2_3b", "llama_3_1_8b", "llama_3_8b"]

for model_name in llama_models:
    try:
        print(f"Testing Llama model: {model_name}...")
        model_obj = getattr(g4f.models, model_name, model_name)
        response = g4f.ChatCompletion.create(
            model=model_obj,
            messages=[{"role": "user", "content": "Explain equity in 10 words."}],
            timeout=8
        )
        print(f"Success for {model_name}: {response}")
        break
    except Exception as e:
        print(f"Failed for {model_name}: {e}")
    print("----------------------------------------")
