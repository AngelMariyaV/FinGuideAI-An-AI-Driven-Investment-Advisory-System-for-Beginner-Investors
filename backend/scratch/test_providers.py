import g4f

providers = [
    g4f.Provider.Blackbox,
    g4f.Provider.DuckDuckGo,
    g4f.Provider.You,
    g4f.Provider.DeepInfra,
]

for provider in providers:
    try:
        print(f"Testing {provider.__name__}...")
        response = g4f.ChatCompletion.create(
            model="gpt-3.5-turbo",
            provider=provider,
            messages=[{"role": "user", "content": "Hello, say 'Working'"}],
        )
        print(f"Result: {response}")
    except Exception as e:
        print(f"Failed: {e}")
