import json
from django.http import JsonResponse
# we are creating an API Endpoint view

def api_home(request,*args,**kwargs):
    print(request.GET)
    print(request.POST)
    body = request.body #body will have byte string of JSON Data
    data = {}
    try:
        data=json.loads(body) #string of JSON data -> python Dict
    except:
        pass
    print(data.keys())
    print(request.headers)
    data['params'] = dict(request.GET)
    data['headers'] = dict(request.headers)
    data['content_type']=request.content_type
    return JsonResponse(data)
