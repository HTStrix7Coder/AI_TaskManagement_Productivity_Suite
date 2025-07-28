import requests
# endpoint is like a URL
#the server is sending back and HTML document
endpoint = "http://localhost:8000/api/"
get_response = requests.post(endpoint,json={"title":"Hello world"})#API(application programming interface)
#print(get_response.headers)
print(get_response.text)
print(get_response.status_code)
#HTTP Request -> HTML
#REST API HTTP Request -> JSON(xml)
#a web api allows someone to work with ur application
#print(get_response.json())
#print(get_response.status_code)
#Javascript Object Notation(JSON) ~ Python Dictionary