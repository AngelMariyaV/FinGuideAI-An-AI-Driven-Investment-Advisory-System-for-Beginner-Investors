import g4f

print("Models in g4f:")
for model_name in dir(g4f.models):
    if not model_name.startswith("_"):
        print(model_name)
