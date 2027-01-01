import hashlib
import hmac
import json

from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from . import paystack
from .models import Payment
from .services import confirm_payment


def signature_is_valid(header, body):
    secret = settings.PAYSTACK_SECRET_KEY
    if not secret:
        return False
    expected = hmac.new(secret.encode(), body, hashlib.sha512).hexdigest()
    return hmac.compare_digest(header.encode(), expected.encode())


@csrf_exempt  # Paystack has no CSRF token; the signature protects this instead
@require_POST
def paystack_webhook(request):
    if not signature_is_valid(request.headers.get("x-paystack-signature", ""), request.body):
        return HttpResponse(status=401)

    event = json.loads(request.body)
    if event.get("event") == "charge.success":
        reference = event.get("data", {}).get("reference", "")
        payment = Payment.objects.filter(reference=reference).first()
        if payment:
            try:
                confirm_payment(payment)
            except paystack.PaystackError:
                return HttpResponse(status=502)  # Paystack will try again
    return HttpResponse(status=200)