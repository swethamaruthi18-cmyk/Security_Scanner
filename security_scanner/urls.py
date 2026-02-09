
from django.urls import path
from scanner import views

urlpatterns = [
    path("", views.home),
    path("api/", views.api_docs),
    path("docs/", views.documentation),
    path("contact/", views.contact_info),
    path("scan/", views.scan_headers),
]
