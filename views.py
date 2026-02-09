from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
import json
import requests
from datetime import datetime
import urllib3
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
    "Cross-Origin-Resource-Policy": "CORP protection"
}

SCORE_THRESHOLDS = [
    {"score": 10, "min": 91, "max": 100, "color": "#f1c40f", "label": "Perfect", "description": "Excellent security configuration"},
    {"score": 9, "min": 81, "max": 90, "color": "#2ecc71", "label": "Excellent", "description": "Very good security configuration"},
    {"score": 8, "min": 71, "max": 80, "color": "#27ae60", "label": "Very Good", "description": "Strong security configuration"},
    {"score": 7, "min": 61, "max": 70, "color": "#e67e22", "label": "Good", "description": "Good security configuration"},
    {"score": 6, "min": 51, "max": 60, "color": "#d35400", "label": "Above Average", "description": "Above average security"},
    {"score": 5, "min": 41, "max": 50, "color": "#f39c12", "label": "Average", "description": "Average security configuration"},
    {"score": 4, "min": 31, "max": 40, "color": "#e74c3c", "label": "Below Average", "description": "Below average security"},
    {"score": 3, "min": 21, "max": 30, "color": "#c0392b", "label": "Weak", "description": "Weak security configuration"},
    {"score": 2, "min": 11, "max": 20, "color": "#96281b", "label": "Poor", "description": "Poor security configuration"},
    {"score": 1, "min": 0, "max": 10, "color": "#7f8c8d", "label": "Very Poor", "description": "Very poor security, immediate action needed"}
]

def calculate_score_info(score, total):
    try:
        if total == 0:
            return SCORE_THRESHOLDS[-1]
        
        percent = (score / total) * 100
        
        for score_info in SCORE_THRESHOLDS:
            if score_info["min"] <= percent <= score_info["max"]:
                return score_info
        
        if percent > 100:
            return SCORE_THRESHOLDS[0]
        elif percent < 0:
            return SCORE_THRESHOLDS[-1]
        
        if percent <= 10:
            return SCORE_THRESHOLDS[-1]
        elif percent <= 20:
            return SCORE_THRESHOLDS[-2]
        elif percent <= 30:
            return SCORE_THRESHOLDS[-3]
        elif percent <= 40:
            return SCORE_THRESHOLDS[-4]
        elif percent <= 50:
            return SCORE_THRESHOLDS[-5]
        elif percent <= 60:
            return SCORE_THRESHOLDS[-6]
        elif percent <= 70:
            return SCORE_THRESHOLDS[-7]
        elif percent <= 80:
            return SCORE_THRESHOLDS[-8]
        elif percent <= 90:
            return SCORE_THRESHOLDS[-9]
        else:
            return SCORE_THRESHOLDS[0]
            
    except Exception as e:
        print(f"Score calculation error: {e}")
        return {
            "score": 1,
            "color": "#7f8c8d",
            "label": "Error",
            "description": "Score calculation error"
        }

def home(request):
    return render(request, 'index.html')

def api_docs(request):
    return JsonResponse({
        "api_endpoints": {
            "/scan": {
                "method": "POST",
                "description": "Scan a website's security headers",
                "parameters": {
                    "url": "Website URL to scan (string)"
                },
                "example": {
                    "request": {"url": "example.com"},
                    "response": "JSON with security headers analysis"
                }
            }
        },
        "version": "1.0.0",
        "author": "Security Headers Scanner"
    })

def documentation(request):
    return JsonResponse({
        "documentation": {
            "overview": "Security Headers Scanner API provides analysis of HTTP security headers",
            "usage": "Send POST request to /scan with JSON payload containing 'url'",
            "headers_scanned": list(SECURITY_HEADERS.keys()),
            "scoring_system": "Score from 1-10 where 1-10%=1, 11-20%=2, ..., 91-100%=10",
            "security_standards": [
                "OWASP Security Headers",
                "Mozilla Observatory",
                "SecurityHeaders.io"
            ]
        }
    })

def contact_info(request):
    return JsonResponse({
        "contact": {
            "email": "security@example.com",
            "github": "https://github.com/security-headers-scanner",
            "website": "https://security-scanner.example.com",
            "report_issues": "https://github.com/security-headers-scanner/issues",
            "documentation": "https://security-scanner.example.com/docs"
        },
        "support": "For support inquiries, please email security@example.com",
        "contributing": "We welcome contributions! Visit our GitHub repository."
    })

@csrf_exempt
def scan_headers(request):
    try:
        data = json.loads(request.body)
        
        if not data or 'url' not in data:
            return JsonResponse({"error": "No URL provided"}, status=400)
        
        url = data.get("url", "").strip()
        if not url:
            return JsonResponse({"error": "Empty URL provided"}, status=400)

        url = url.lower().strip()
        
        if not url.startswith(('http://', 'https://')):
            url = "https://" + url
        
        url = url.rstrip('/')
        
        session = requests.Session()
        session.verify = False
        session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        })
        
        try:
            response = session.get(url, timeout=10, allow_redirects=True)
        except requests.exceptions.SSLError:
            if url.startswith('https://'):
                url = url.replace('https://', 'http://')
                try:
                    response = session.get(url, timeout=10, allow_redirects=True)
                except Exception as e:
                    return JsonResponse({"error": f"HTTP connection failed: {str(e)}"}, status=503)
            else:
                return JsonResponse({"error": "SSL certificate error"}, status=503)
        except requests.exceptions.RequestException as e:
            return JsonResponse({"error": f"Connection failed: {str(e)}"}, status=503)
        
        headers = response.headers
        
        present = {}
        missing = {}
        score = 0
        total = len(SECURITY_HEADERS)

        for header, desc in SECURITY_HEADERS.items():
            if header in headers:
                present[header] = headers[header]
                score += 1
            else:
                missing[header] = desc

        score_info = calculate_score_info(score, total)

        return JsonResponse({
            "url": url,
            "final_url": response.url,
            "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "status": response.status_code,
            "present": present,
            "missing": missing,
            "score": score,
            "total": total,
            "percentage": round((score / total) * 100, 1) if total > 0 else 0,
            "score_value": score_info["score"],
            "score_color": score_info["color"],
            "score_label": score_info["label"],
            "score_description": score_info["description"],
            "https": url.startswith("https") or response.url.startswith("https"),
            "server": headers.get("Server", "Unknown"),
            "cookies": headers.get("Set-Cookie", "None"),
            "redirects": len(response.history)
        })

    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON data"}, status=400)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JsonResponse({
            "error": f"Server error: {str(e)}",
            "hint": "Try using a different URL or check if the website is accessible"
        }, status=500)