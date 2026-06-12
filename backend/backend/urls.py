from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include
from users.views import CustomTokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView


def health_check(_request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check),

    # 🔐 AUTH
    path('api/login/', CustomTokenObtainPairView.as_view()),
    path('api/token/refresh/', TokenRefreshView.as_view()),

    # 📊 YOUR API
    path('api/core/', include('core.urls')),
]