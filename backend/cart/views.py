from rest_framework import permissions, viewsets

from .models import CartItem
from .serializers import CartItemSerializer

# Create your views here.
class CartItemViewSet(viewsets.ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None
    http_method_names = ["get", "post", "patch", "delete"]

    def get_queryset(self):
        # Customers only ever see their own cart
        return (
            CartItem.objects.filter(user=self.request.user)
            .select_related("variant__product")
            .prefetch_related("variant__product__images")
            .order_by("id")
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)