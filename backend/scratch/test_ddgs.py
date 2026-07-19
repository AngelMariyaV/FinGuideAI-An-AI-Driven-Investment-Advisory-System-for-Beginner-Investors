import sys
from ddgs import DDGS

print("Attributes of DDGS:")
print(dir(DDGS))

try:
    with DDGS() as ddgs:
        print("Attributes of instance:")
        print(dir(ddgs))
except Exception as e:
    print("Error:", e)
