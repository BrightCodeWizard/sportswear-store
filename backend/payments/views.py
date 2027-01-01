import secrets

# Create your views here.
from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from orders.models import Order

from . import paystack
from .models import Payment
from .services import confirm_payment
from orders.holds import hold_cutoff




def error(message, code=status.HTTP_400_BAD_REQUEST):
    return Response({"detail": message}, status=code)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def initialize_payment(request):
    order_id = str(request.data.get("order", ""))
    if not order_id.isdigit():
        return error("Which order?")
    order = get_object_or_404(Order, pk=order_id, user=request.user)
    if order.status != Order.Status.PENDING:
        return error("This order is not waiting for payment.")

        if order.created_at < hold_cutoff():
            return error("This order has expired. Please order again.")

    # A new reference for every attempt
    reference = f"order-{order.id}-{secrets.token_hex(6)}"
    Payment.objects.create(order=order, reference=reference, amount=order.total)
    try:
        data = paystack.initialize(
            email=request.user.email,
            amount=order.total,  # from our database, never from the browser
            reference=reference,
            callback_url=f"{settings.FRONTEND_URL}/payment",
        )
    except paystack.PaystackError as problem:
        return error(str(problem), status.HTTP_502_BAD_GATEWAY)
    return Response({"authorization_url": data["authorization_url"]})


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def verify_payment(request):
    payment = get_object_or_404(
        Payment,
        reference=str(request.data.get("reference", "")),
        order__user=request.user,
    )
    try:
        payment = confirm_payment(payment)
    except paystack.PaystackError as problem:
        return error(str(problem), status.HTTP_502_BAD_GATEWAY)
    return Response({"order": payment.order_id, "paid": payment.status == Payment.Status.SUCCESS})