from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models, transaction

from catalog.models import Variant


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

    # The only status changes staff may make by hand
    NEXT_STEPS = {
        "pending": ["cancelled"],
        "paid": ["packed"],
        "packed": ["shipped"],
        "shipped": ["delivered"],
    }

    def _saved_status(self):
        return Order.objects.filter(pk=self.pk).values_list("status", flat=True).first()

    def clean(self):
        old = self._saved_status()
        if old and self.status != old and self.status not in self.NEXT_STEPS.get(old, []):
            allowed = ", ".join(self.NEXT_STEPS.get(old, [])) or "nothing"
            raise ValidationError({"status": f"A {old} order can only change to: {allowed}."})

    @transaction.atomic
    def save(self, *args, **kwargs):
        changed = self._saved_status() != self.status
        super().save(*args, **kwargs)
        if changed:
            OrderUpdate.objects.create(order=self, status=self.status)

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


class OrderUpdate(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="updates")
    status = models.CharField(max_length=20, choices=Order.Status.choices)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"Order {self.order_id}: {self.status}"