from django.conf import settings
from django.db import transaction
from rest_framework import serializers

from cart.models import CartItem
from catalog.models import Variant

from .holds import held_quantities, hold_cutoff
from .models import Order, OrderItem, OrderUpdate



class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["id", "name", "size", "colour", "unit_price", "quantity"]


class OrderUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderUpdate
        fields = ["status", "created_at"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    updates = OrderUpdateSerializer(many=True, read_only=True)
    expired = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id", "status", "region", "city", "street", "phone",
            "subtotal", "delivery_fee", "total", "created_at",
            "items", "updates", "expired",
        ]
        read_only_fields = ["status", "subtotal", "delivery_fee", "total", "created_at"]

    def get_expired(self, order):
        return order.status == Order.Status.PENDING and order.created_at < hold_cutoff()

    @transaction.atomic  # everything below succeeds together, or nothing is saved
    def create(self, validated_data):
        user = validated_data["user"]
        cart = list(CartItem.objects.filter(user=user))
        if not cart:
            raise serializers.ValidationError({"non_field_errors": ["Your cart is empty."]})

        # Lock these variants so two checkouts can't read the same stock at once
        variants = {
            v.id: v
            for v in Variant.objects.select_for_update()
            .select_related("product")
            .filter(id__in=[item.variant_id for item in cart])
            .order_by("id")
        }

        held = held_quantities(list(variants))
        lines = []
        for item in cart:
            variant = variants[item.variant_id]
            if not variant.product.is_active:
                message = f"{variant.product.name} is no longer available."
                raise serializers.ValidationError({"non_field_errors": [message]})
            available = max(variant.stock_qty - held.get(variant.id, 0), 0)
            if item.quantity > available:
                message = f"Only {available} of {variant} available right now."
                raise serializers.ValidationError({"non_field_errors": [message]})
            price = variant.price_override
            if price is None:
                price = variant.product.base_price
            lines.append(
                OrderItem(
                    variant=variant,
                    name=variant.product.name,
                    size=variant.size,
                    colour=variant.colour,
                    unit_price=price,
                    quantity=item.quantity,
                )
            )

        subtotal = sum(line.unit_price * line.quantity for line in lines)
        order = Order.objects.create(
            **validated_data,
            subtotal=subtotal,
            delivery_fee=settings.DELIVERY_FEE,
            total=subtotal + settings.DELIVERY_FEE,
        )
        for line in lines:
            line.order = order
        OrderItem.objects.bulk_create(lines)
        CartItem.objects.filter(user=user).delete()
        return order