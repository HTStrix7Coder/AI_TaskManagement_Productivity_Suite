import requests
# endpoint is like a URL
#the server is sending back and HTML document
endpoint = "http://localhost:8000/api/products/1/"
get_response = requests.get(endpoint)#API(application programming interface)
print(get_response.json())