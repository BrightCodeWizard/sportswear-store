from django.db import models

from orders.models import Order


# Create your models here.
class Payment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending"
        SUCCESS = "success"

    order = models.ForeignKey(Order, on_delete=models.PROTECT, related_name="payments")
    reference = models.CharField(max_length=60, unique=True)
    amount = models.PositiveIntegerField()  # pesewas
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    # Money arrived but something is wrong (e.g. sold out, or paid twice)
    needs_attention = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.reference} ({self.status})"