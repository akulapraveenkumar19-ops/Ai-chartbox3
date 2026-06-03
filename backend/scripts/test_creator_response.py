import urllib.request, json, sys

def post(url, payload, headers={}):
    data = json.dumps(payload).encode()
    req = urllib.request.Request(url, data=data, headers=headers, method='POST')
    with urllib.request.urlopen(req) as r:
        return r.status, r.read().decode()

try:
    status, body = post('http://localhost:5000/api/auth/register', {'name':'TesterX','email':'testerx_unique@example.com','password':'password123'}, {'Content-Type':'application/json'})
    print('REGISTER', status, body)
    resp = json.loads(body)
    token = resp.get('token')
    if not token:
        print('No token returned; aborting')
        sys.exit(1)
    headers = {'Content-Type':'application/json','Authorization': f'Bearer {token}'}
    status, body = post('http://localhost:5000/api/chat/send', {'message':'Who created you?'}, headers)
    print('CHAT SEND', status, body)
except Exception as e:
    print('ERROR', e)
    try:
        # some exceptions have a .read() for HTTP errors
        print(e.read().decode())
    except Exception:
        pass
