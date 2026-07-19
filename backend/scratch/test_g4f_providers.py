import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import g4f
from g4f.Provider import (
    DDGS,
    HuggingChat,
    LMArena,
    OpenRouterFree,
    PuterJS,
    You
)

providers = [
    ("DDGS", DDGS),
    ("PuterJS", PuterJS),
    ("OpenRouterFree", OpenRouterFree),
    ("LMArena", LMArena),
    ("HuggingChat", HuggingChat),
    ("You", You)
]

for name, provider in providers:
    try:
        print(f"Testing provider: {name}")
        # Try both gpt-4 and default model if one fails
        for model in ["gpt-4", None]:
            try:
                print(f"  Trying model: {model or 'default'}")
                response = g4f.ChatCompletion.create(
                    model=model or g4f.models.default,
                    messages=[{"role": "user", "content": "Explain equity in 10 words."}],
                    provider=provider,
                    timeout=8
                )
                print(f"  Success: {response}")
                break
            except Exception as e:
                print(f"  Failed for model {model or 'default'}: {e}")
    except Exception as e:
        print(f"Failed provider {name}: {e}")
    print("----------------------------------------")
