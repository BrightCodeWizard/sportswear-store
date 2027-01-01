from django.db import transaction
from django.utils import timezone

from catalog.models import Variant
from orders.models import Order

from . import paystack
from .models import Payment
from orders.holds import held_quantities


def confirm_payment(payment):
    """Ask Paystack what really happened. Safe to call many times."""
    if payment.status == Payment.Status.SUCCESS:
        return payment

    data = paystack.verify(payment.reference)
    if (
        data.get("status") != "success"
        or data.get("currency") != "GHS"
        or data.get("amount", 0) < payment.amount
    ):
        return payment

    with transaction.atomic():
        # Lock the order, then re-read the payment, so two requests can't both act
        order = Order.objects.select_for_update().get(pk=payment.order_id)
        payment = Payment.objects.get(pk=payment.pk)
        if payment.status == Payment.Status.SUCCESS:
            return payment

        payment.status = Payment.Status.SUCCESS
        payment.paid_at = timezone.now()

        if order.status != Order.Status.PENDING:
            payment.needs_attention = True  # e.g. paid twice
        else:
            items = list(order.items.all())
            variants = {
                v.id: v
                for v in Variant.objects.select_for_update()
                .filter(id__in=[i.variant_id for i in items])
                .order_by("id")
            }
                        # Don't take items that are on hold for someone else
            held = held_quantities(list(variants), exclude_order=order)
            if all(
                variants[i.variant_id].stock_qty - held.get(i.variant_id, 0) >= i.quantity
                for i in items
            ):
                for item in items:
                    variant = variants[item.variant_id]
                    variant.stock_qty -= item.quantity
                    variant.save(update_fields=["stock_qty"])
            else:
                payment.needs_attention = True  # sold out before payment arrived
            order.status = Order.Status.PAID
            order.save(update_fields=["status"])

        payment.save()
    return payment