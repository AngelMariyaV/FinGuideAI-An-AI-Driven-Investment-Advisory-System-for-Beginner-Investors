import sys

try:
    import duckduckgo_search
    print("duckduckgo_search version:", duckduckgo_search.__version__)
    from duckduckgo_search import DDGS
    print("DDGS imported successfully from duckduckgo_search")
    
    print("Attributes of DDGS:")
    print(dir(DDGS))
    
    with DDGS() as ddgs:
        print("Attributes of instance:")
        print(dir(ddgs))
except Exception as e:
    print("Error:", e)
