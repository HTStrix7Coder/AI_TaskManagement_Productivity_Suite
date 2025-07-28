import json
from django.forms.models import model_to_dict
#from django.http import JsonResponse,HttpResponse
from rest_framework.decorators import api_view
from rest_framework.response import Response
from yaml import serialize
# JsonResponse accepts a dictionary as an argument
# HttpsResponse accepts a string as an argument
# we are creating an API Endpoint view
from products.models import Product
from products.serializers import ProductSerializer
@api_view(['POST'])
def api_home(request,*args,**kwargs):
    """
    DRF API View
    """
    serializer = ProductSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        print(serializer.data)
        data=serializer.data
        return Response(data)
    return Response({"invalid":"not good data"},status=400)
