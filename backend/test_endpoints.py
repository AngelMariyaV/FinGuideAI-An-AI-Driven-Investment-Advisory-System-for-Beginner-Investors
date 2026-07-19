import requests

url = 'http://127.0.0.1:5000/api'
headers = {}

# 1. Register & Login to get token
reg_res = requests.post(f'{url}/auth/register', json={'username':'verifyuser', 'password':'password'})
print('Register status:', reg_res.status_code)

login_res = requests.post(f'{url}/auth/login', json={'username':'verifyuser', 'password':'password'})
print('Login status:', login_res.status_code)
token = login_res.json().get('access_token')
if token:
    headers['Authorization'] = f'Bearer {token}'
    print('Token obtained successfully.')

# 2. Get Profile
profile_res = requests.get(f'{url}/user/profile', headers=headers)
print('Get Profile status:', profile_res.status_code)
if profile_res.status_code == 200:
    print('Profile data:', list(profile_res.json().keys()))

# 3. Update profile
update_res = requests.post(f'{url}/user/update', headers=headers, json={'name': 'Verifier', 'risk_profile': 'High'})
print('Update Profile status:', update_res.status_code)

# 4. Get Recommendations
recs_res = requests.get(f'{url}/stocks/recommendations', headers=headers)
print('Get Recommendations status:', recs_res.status_code)
if recs_res.status_code == 200:
    print('Recommendations count:', len(recs_res.json()))

# 5. Get Dashboard Market Data
market_res = requests.get(f'{url}/dashboard/market-data')
print('Market Data status:', market_res.status_code)
if market_res.status_code == 200:
    print('Market Data count:', len(market_res.json()))

# 6. Get Dashboard News
news_res = requests.get(f'{url}/dashboard/news')
print('News status:', news_res.status_code)
if news_res.status_code == 200:
    print('News count:', len(news_res.json()))

# 7. Get Dashboard AI Briefing
briefing_res = requests.get(f'{url}/dashboard/ai-briefing')
print('AI Briefing status:', briefing_res.status_code)
if briefing_res.status_code == 200:
    print('Briefing key:', briefing_res.json().get('briefing') is not None)

# 8. Get Stock History
hist_res = requests.get(f'{url}/stocks/AAPL/history')
print('AAPL History status:', hist_res.status_code)
if hist_res.status_code == 200:
    print('History data points:', len(hist_res.json().get('history', [])))

# 9. Get Stock Prediction
pred_res = requests.get(f'{url}/stocks/AAPL/predict')
print('AAPL Prediction status:', pred_res.status_code)
if pred_res.status_code == 200:
    print('Prediction trend:', pred_res.json().get('insight', {}).get('trend'))

# 10. Chatbot Query
chat_res = requests.post(f'{url}/chat/', json={'message': 'What is compound interest?'})
print('Chatbot status:', chat_res.status_code)
if chat_res.status_code == 200:
    print('Chatbot reply length:', len(chat_res.json().get('reply', '')))
