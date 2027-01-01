from rest_framework import permissions, viewsets

from .models import Order
from .serializers import OrderSerializer
from django.conf import settings
from rest_framework.decorators import action
from rest_framework.response import Response 

# Create your views here.
class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post"]

    @action(detail=False, url_path="delivery-fee")
    def delivery_fee(self, request):
        return Response({"delivery_fee": settings.DELIVERY_FEE})

    def get_queryset(self):
        # Customers only ever see their own orders
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items", "updates")
            .order_by("-created_at")
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)