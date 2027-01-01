from django.urls import path
from .webhooks import paystack_webhook
 
from . import views

urlpatterns = [
    path("initialize/", views.initialize_payment),
    path("verify/", views.verify_payment),
    path("webhook/", paystack_webhook),
] 