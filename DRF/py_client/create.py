import requests
# endpoint is like a URL
#the server is sending back and HTML document
endpoint = "http://localhost:8000/api/products/"
data={
    "title":"This field is done"
}
get_response = requests.post(endpoint,json=data)#API(application programming interface)
print(get_response.json())