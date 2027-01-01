from rest_framework import serializers

from .models import CartItem


class CartItemSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="variant.product.name", read_only=True)
    size = serializers.CharField(source="variant.size", read_only=True)
    colour = serializers.CharField(source="variant.colour", read_only=True)
    unit_price = serializers.SerializerMethodField()
    line_total = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    slug = serializers.CharField(source="variant.product.slug", read_only=True)
    quantity = serializers.IntegerField(min_value=1, default=1)

    class Meta:
        model = CartItem
        fields = ["id", "variant", "quantity", "name", "size", "colour", "unit_price", "line_total", "image", "slug"]

    def get_unit_price(self, item):
        return item.variant.price

    def get_image(self, item):
        images = sorted(item.variant.product.images.all(), key=lambda i: (not i.is_primary, i.id))
        if not images:
            return None
        return self.context["request"].build_absolute_uri(images[0].image.url)

    def get_line_total(self, item):
        return self.get_unit_price(item) * item.quantity

    def validate(self, data):
        if self.instance:  # changing an existing line: only the quantity may change
            data.pop("variant", None)
            variant = self.instance.variant
            wanted = data.get("quantity", self.instance.quantity)
        else:
            variant = data["variant"]
            user = self.context["request"].user
            existing = CartItem.objects.filter(user=user, variant=variant).first()
            wanted = data.get("quantity", 1) + (existing.quantity if existing else 0)

        if not variant.product.is_active:
            raise serializers.ValidationError("This product is not available.")
        if wanted > variant.stock_qty:
            raise serializers.ValidationError(f"Only {variant.stock_qty} left in stock.")
        return data

    def create(self, validated_data):
        item, created = CartItem.objects.get_or_create(
            user=validated_data["user"],
            variant=validated_data["variant"],
            defaults={"quantity": validated_data.get("quantity", 1)},
        )
        if not created:
            item.quantity += validated_data.get("quantity", 1)
            item.save()
        return item