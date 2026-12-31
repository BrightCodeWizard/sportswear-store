from django.conf import settings
from django.db import models

from catalog.models import Variant

# Create your models here. 
class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending"
        PAID = "paid"
        PACKED = "packed"
        SHIPPED = "shipped"
        DELIVERED = "delivered"
        CANCELLED = "cancelled"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="orders")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    # A copy of the delivery details, so old orders never change
    region = models.CharField(max_length=60)
    city = models.CharField(max_length=60)
    street = models.CharField(max_length=200)
    phone = models.CharField(max_length=20)

    subtotal = models.PositiveIntegerField()
    delivery_fee = models.PositiveIntegerField()
    total = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order {self.pk} ({self.status})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    variant = models.ForeignKey(Variant, on_delete=models.PROTECT)

    # Copied at the time of purchase
    name = models.CharField(max_length=200)
    size = models.CharField(max_length=20)
    colour = models.CharField(max_length=40)
    unit_price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField()

    def __str__(self):
        return f"{self.quantity} x {self.name} ({self.size}, {self.colour})"