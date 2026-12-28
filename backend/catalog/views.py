from rest_framework import filters, viewsets

from .models import Brand, Category, Product
from .serializers import BrandSerializer, CategorySerializer, ProductSerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.order_by("name")
    serializer_class = CategorySerializer
    lookup_field = "slug"


class BrandViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Brand.objects.order_by("name")
    serializer_class = BrandSerializer
    lookup_field = "slug"


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    lookup_field = "slug"
    filter_backends = [filters.SearchFilter]
    search_fields = ["name", "description", "brand__name", "category__name"]

    def get_queryset(self):
        products = (
            Product.objects.filter(is_active=True)
            .select_related("category", "brand")
            .prefetch_related("images", "variants__product")
            .order_by("name")
        )
        category = self.request.query_params.get("category")
        brand = self.request.query_params.get("brand")
        if category:
            products = products.filter(category__slug=category)
        if brand:
            products = products.filter(brand__slug=brand)
        return products