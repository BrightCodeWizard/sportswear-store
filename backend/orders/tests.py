import hashlib
import hmac
import json
from datetime import timedelta
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APITestCase

from catalog.models import Brand, Category, Product, Variant
from orders.models import Order
from payments import paystack
from payments.models import Payment

ADDRESS = {"region": "Eastern", "city": "Koforidua", "street": "Main St", "phone": "0240000000"}


@override_settings(DELIVERY_FEE=2000, HOLD_MINUTES=30, PAYSTACK_SECRET_KEY="sk_test_fake")
class ShopTests(APITestCase):
    def setUp(self):
        """A tiny pretend shop, built fresh before every test."""
        category = Category.objects.create(name="Jerseys", slug="jerseys")
        brand = Brand.objects.create(name="Puma", slug="puma")
        self.product = Product.objects.create(
            name="Jersey", slug="jersey", category=category, brand=brand, base_price=25000
        )
        self.variant = Variant.objects.create(
            product=self.product, sku="J-M", size="M", colour="White", stock_qty=1
        )
        User = get_user_model()
        self.ama = User.objects.create_user(email="ama@example.com", password="Str0ng!pass99")
        self.kofi = User.objects.create_user(email="kofi@example.com", password="Str0ng!pass99")

    # Helpers
    def place_order(self, user):
        self.client.force_authenticate(user)
        self.client.post("/api/v1/cart/items/", {"variant": self.variant.id, "quantity": 1})
        return self.client.post("/api/v1/orders/", ADDRESS)

    def pay(self, order_id, amount=27000):
        payment = Payment.objects.create(
            order_id=order_id, reference=f"ref-{order_id}", amount=27000
        )
        answer = {"status": "success", "currency": "GHS", "amount": amount}
        with patch.object(paystack, "verify", return_value=answer):  # no real Paystack
            self.client.post("/api/v1/payments/verify/", {"reference": payment.reference})

    def stock(self):
        self.variant.refresh_from_db()
        return self.variant.stock_qty

    # Tests
    def test_server_works_out_the_total(self):
        response = self.place_order(self.ama)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total"], 27000)

    def test_old_order_keeps_its_price(self):
        self.place_order(self.ama)
        self.product.base_price = 30000
        self.product.save()
        order = self.client.get("/api/v1/orders/").data["results"][0]
        self.assertEqual(order["items"][0]["unit_price"], 25000)

    def test_last_item_is_held_for_the_first_customer(self):
        self.place_order(self.ama)
        self.assertEqual(self.place_order(self.kofi).status_code, 400)

    def test_hold_ends_after_30_minutes(self):
        first = self.place_order(self.ama)
        Order.objects.filter(pk=first.data["id"]).update(
            created_at=timezone.now() - timedelta(minutes=31)
        )
        self.assertEqual(self.place_order(self.kofi).status_code, 201)

    def test_payment_marks_order_paid_and_reduces_stock_once(self):
        order_id = self.place_order(self.ama).data["id"]
        self.pay(order_id)
        self.client.post("/api/v1/payments/verify/", {"reference": f"ref-{order_id}"})
        self.assertEqual(Order.objects.get(pk=order_id).status, "paid")
        self.assertEqual(self.stock(), 0)

    def test_paying_too_little_does_not_count(self):
        order_id = self.place_order(self.ama).data["id"]
        self.pay(order_id, amount=100)
        self.assertEqual(Order.objects.get(pk=order_id).status, "pending")
        self.assertEqual(self.stock(), 1)

    def test_webhook_rejects_a_fake_signature(self):
        response = self.client.post(
            "/api/v1/payments/webhook/", "{}", content_type="application/json",
            HTTP_X_PAYSTACK_SIGNATURE="fake",
        )
        self.assertEqual(response.status_code, 401)

    def test_real_webhook_marks_order_paid(self):
        order_id = self.place_order(self.ama).data["id"]
        Payment.objects.create(order_id=order_id, reference="hook", amount=27000)
        body = json.dumps({"event": "charge.success", "data": {"reference": "hook"}})
        signature = hmac.new(b"sk_test_fake", body.encode(), hashlib.sha512).hexdigest()
        answer = {"status": "success", "currency": "GHS", "amount": 27000}
        with patch.object(paystack, "verify", return_value=answer):
            response = self.client.post(
                "/api/v1/payments/webhook/", body, content_type="application/json",
                HTTP_X_PAYSTACK_SIGNATURE=signature,
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Order.objects.get(pk=order_id).status, "paid")

    def test_customers_cannot_see_each_others_orders(self):
        self.place_order(self.ama)
        self.client.force_authenticate(self.kofi)
        self.assertEqual(self.client.get("/api/v1/orders/").data["count"], 0)

    def test_unpaid_order_cannot_be_packed(self):
        order = Order.objects.get(pk=self.place_order(self.ama).data["id"])
        order.status = "packed"
        with self.assertRaises(ValidationError):
            order.full_clean()