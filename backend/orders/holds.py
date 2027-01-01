from datetime import timedelta

from django.conf import settings
from django.db.models import Sum
from django.utils import timezone

from .models import Order, OrderItem


def hold_cutoff():
    """Orders made before this time no longer hold any stock."""
    return timezone.now() - timedelta(minutes=settings.HOLD_MINUTES)


def held_quantities(variant_ids, exclude_order=None):
    """How many of each variant are set aside for unpaid, recent orders."""
    items = OrderItem.objects.filter(
        variant_id__in=variant_ids,
        order__status=Order.Status.PENDING,
        order__created_at__gte=hold_cutoff(),
    )
    if exclude_order:
        items = items.exclude(order=exclude_order)
    rows = items.values("variant_id").annotate(total=Sum("quantity"))
    return {row["variant_id"]: row["total"] for row in rows}