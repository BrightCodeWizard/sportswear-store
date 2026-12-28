from rest_framework import serializers

from .models import Brand, Category, Product, ProductImage, Variant

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]

class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name", "slug"]

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image", "is_primary"]

class VariantSerializer(serializers.ModelSerializer):
    price = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Variant
        fields = ["id", "sku", "size", "colour", "price", "in_stock"]

    def get_price(self, variant):
        if variant.price_override is not None: 
            return variant.price_override
        return variant.product.base_price

    def get_in_stock(self, variant):
        return variant.stock_qty > 0

class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    brand = BrandSerializer()
    images = ProductImageSerializer(many=True)
    variants = VariantSerializer(many=True)
  
    class Meta:
        model = Product
        fields = ["id", "name", "slug", "description", "base_price", "category", "brand", "images", "variants"] 

        
