from django.db.models import Exists, OuterRef
from django.db.models.functions import Coalesce
from rest_framework import filters, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Brand, Category, Product, Variant
from .serializers import BrandSerializer, CategoryTileSerializer, ProductSerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.order_by("name")
    serializer_class = CategoryTileSerializer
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

    # What the customer may sort by. "-id" means newest first.
    SORTS = {
        "newest": ["-id"],
        "price_low": ["current_price", "-id"],
        "price_high": ["-current_price", "-id"],
        "rating": ["-rating", "-rating_count", "-id"],
    }

    def get_queryset(self):
        params = self.request.query_params
        products = (
            Product.objects.filter(is_active=True)
            .annotate(current_price=Coalesce("sale_price", "base_price"))
            .select_related("category", "brand")
            .prefetch_related("images", "variants__product")
        )
        if params.get("category"):
            products = products.filter(category__slug=params["category"])
        if params.get("brand"):
            products = products.filter(brand__slug=params["brand"])
        if params.get("sale"):
            products = products.filter(sale_price__isnull=False)

        # Size and colour must match the same item, and it must be in stock
        wanted = {key: params[key] for key in ("size", "colour") if params.get(key)}
        if wanted:
            matching = Variant.objects.filter(product=OuterRef("pk"), stock_qty__gt=0, **wanted)
            products = products.filter(Exists(matching))

        # Prices arrive in pesewas
        for name, lookup in [("min_price", "current_price__gte"), ("max_price", "current_price__lte")]:
            value = params.get(name, "")
            if value.isdecimal():
                products = products.filter(**{lookup: int(value)})

        return products.order_by(*self.SORTS.get(params.get("sort"), self.SORTS["newest"]))

    @action(detail=False)
    def choices(self, request):
        """The sizes and colours that can be chosen in the filter panel."""
        variants = Variant.objects.filter(product__is_active=True, stock_qty__gt=0)
        order = ["XS", "S", "M", "L", "XL", "XXL"]
        sizes = sorted(
            set(variants.values_list("size", flat=True)),
            key=lambda s: (order.index(s) if s in order else len(order), s),
        )
        colours = sorted(set(variants.values_list("colour", flat=True)))
        return Response({"sizes": sizes, "colours": colours})
