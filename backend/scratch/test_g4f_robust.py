import g4f

models_to_test = [
    "gpt-4",
    "gpt-4o",
    "gpt-4o-mini",
    "qwen_2_5_coder_32b",
    "phi_4",
    "deepseek_v3"
]

for model in models_to_test:
    try:
        print(f"Testing model: {model}")
        response = g4f.ChatCompletion.create(
            model=model,
            messages=[{"role": "user", "content": "Explain equity in 10 words."}],
            timeout=8
        )
        print(f"Success for {model}: {response}")
    except Exception as e:
        print(f"Failed for {model}: {e}")
    print("----------------------------------------")
