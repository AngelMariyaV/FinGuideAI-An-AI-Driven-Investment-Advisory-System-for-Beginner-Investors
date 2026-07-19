import requests

url = 'http://127.0.0.1:5000/api'
# Try to register first, ignore if user already exists
reg_res = requests.post(f'{url}/auth/register', json={'username':'testuser2', 'password':'password'})
print('Register Status:', reg_res.status_code, reg_res.text)

res = requests.post(f'{url}/auth/login', json={'username':'testuser2', 'password':'password'})
token = res.json().get('access_token')
print('Token:', token[:20] if token else None)

headers = {'Authorization': f'Bearer {token}'}

# Update profile
update_data = {
    'name': 'Test User Two',
    'age': 30,
    'investing_experience': 'Intermediate',
    'investment_goals': 'Growth,Retirement',
    'investment_horizon': 'Medium'
}
res_update = requests.post(f'{url}/user/update', headers=headers, json=update_data)
print('Update Status:', res_update.status_code)
print('Update Response:', res_update.text)

# Risk Assessment
res_risk = requests.post(f'{url}/user/risk-assessment', headers=headers, json={'score': 15})
print('Risk Status:', res_risk.status_code)
print('Risk Response:', res_risk.text)

# Get Profile again
res2 = requests.get(f'{url}/user/profile', headers=headers)
print('Status:', res2.status_code)
print('Response:', res2.text)
