
from django.http import JsonResponse
from django.shortcuts import render
from datetime import datetime
import requests, urllib3
from urllib3.exceptions import InsecureRequestWarning

urllib3.disable_warnings(InsecureRequestWarning)

SECURITY_HEADERS = {
    "Content-Security-Policy": "Helps prevent XSS attacks",
    "Strict-Transport-Security": "Forces HTTPS",
    "X-Frame-Options": "Protects against clickjacking",
    "X-Content-Type-Options": "Prevents MIME-type sniffing",
    "Referrer-Policy": "Controls referrer header",
    "Permissions-Policy": "Controls browser features",
    "X-XSS-Protection": "Basic XSS protection",
    "Cross-Origin-Embedder-Policy": "COEP protection",
    "Cross-Origin-Opener-Policy": "COOP protection",
    "Cross-Origin-Resource-Policy": "CORP protection",
}

def home(request):
    return render(request, "index.html")

def api_docs(request):
    return JsonResponse({"api": "Security Header Scanner"})

def documentation(request):
    return JsonResponse({"headers": list(SECURITY_HEADERS.keys())})

def contact_info(request):
    return JsonResponse({"email": "security@example.com"})

def scan_headers(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    import json
    data = json.loads(request.body or "{}")
    url = data.get("url", "").strip()

    if not url:
        return JsonResponse({"error": "No URL provided"}, status=400)

    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    session = requests.Session()
    session.verify = False
    r = session.get(url, timeout=10, allow_redirects=True)

    present, missing = {}, {}
    score = 0

    for h, d in SECURITY_HEADERS.items():
        if h in r.headers:
            present[h] = r.headers[h]
            score += 1
        else:
            missing[h] = d

    return JsonResponse({
        "url": url,
        "status": r.status_code,
        "present": present,
        "missing": missing,
        "score": score,
        "time": datetime.now().isoformat(),
    })
