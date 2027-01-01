from rest_framework import serializers

from .models import Brand, Category, Product, ProductImage, Variant


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class CategoryTileSerializer(CategorySerializer):
    """A category with a photo, for the home page tiles."""

    image = serializers.SerializerMethodField()

    class Meta(CategorySerializer.Meta):
        fields = ["id", "name", "slug", "image"]

    def get_image(self, category):
        photo = (
            ProductImage.objects.filter(product__category=category, product__is_active=True)
            .order_by("-is_primary", "-product_id", "id")
            .first()
        )
        if not photo:
            return None
        return self.context["request"].build_absolute_uri(photo.image.url)


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name", "slug"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image", "is_primary"]


class VariantSerializer(serializers.ModelSerializer):
    price = serializers.IntegerField(read_only=True)
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Variant
        fields = ["id", "sku", "size", "colour", "price", "in_stock"]

    def get_in_stock(self, variant):
        return variant.stock_qty > 0


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    brand = BrandSerializer()
    images = ProductImageSerializer(many=True)
    variants = VariantSerializer(many=True)
    rating = serializers.FloatField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "description", "base_price", "sale_price",
            "rating", "rating_count", "category", "brand", "images", "variants",
        ]
