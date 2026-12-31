from django.conf import settings
from django.db import models


# Create your models here
from catalog.models import Variant


class CartItem(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="cart_items")
    variant = models.ForeignKey(Variant, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "variant"], name="one_cart_line_per_variant")
        ]

    def __str__(self):
        return f"{self.quantity} x {self.variant}"