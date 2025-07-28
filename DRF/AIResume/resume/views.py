from rest_framework.decorators import api_view
from rest_framework.response import Response
import pdfplumber
import requests

LM_API_URL = "http://localhost:1234/v1/chat/completions"
MODEL_NAME = "mistral-7b-instruct-v0.3"

def extract_text(file):
    with pdfplumber.open(file) as pdf:
        return "\n".join(page.extract_text() for page in pdf.pages if page.extract_text())

@api_view(['POST'])
def upload_resume(request):
    file = request.FILES['resume']
    resume_text = extract_text(file)
    prompt = f"""You're a career coach. Review this resume and provide:
1. Score out of 10
2. 3 strengths
3. 3 weaknesses
4. Suggestions for improvement

Resume:
{resume_text}
"""
    response = requests.post(LM_API_URL, json={
        "model": MODEL_NAME,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.7
    })
    feedback = response.json()['choices'][0]['message']['content']
    return Response({'feedback': feedback})
