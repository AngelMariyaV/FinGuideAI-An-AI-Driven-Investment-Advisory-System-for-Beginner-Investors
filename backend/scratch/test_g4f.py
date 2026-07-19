import g4f

try:
    print("Testing g4f with model='gpt-4o-mini' and timeout=12...")
    response = g4f.ChatCompletion.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "user", "content": "Hello"}
        ],
        timeout=12
    )
    print("Response:", response)
except Exception as e:
    print("Error:", e)
