import requests
from django.conf import settings

BASE = "https://api.paystack.co"


class PaystackError(Exception):
    pass


def _call(method, path, **kwargs):
    headers = {"Authorization": f"Bearer {settings.PAYSTACK_SECRET_KEY}"}
    try:
        response = requests.request(method, BASE + path, headers=headers, timeout=20, **kwargs)
        body = response.json()
    except (requests.RequestException, ValueError) as error:
        raise PaystackError("Could not reach Paystack.") from error
    if not response.ok or not body.get("status"):
        raise PaystackError(body.get("message") or "Paystack refused the request.")
    return body["data"]


def initialize(email, amount, reference, callback_url):
    return _call(
        "POST",
        "/transaction/initialize",
        json={
            "email": email,
            "amount": amount,
            "currency": "GHS",
            "reference": reference,
            "callback_url": callback_url,
        },
    )


def verify(reference):
    return _call("GET", f"/transaction/verify/{reference}")