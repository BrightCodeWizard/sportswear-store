from django.core.management import call_command
from django.test import override_settings
from rest_framework.test import APITestCase
import tempfile

from catalog.models import Product, Variant


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class CatalogueTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_sample", verbosity=0, stdout=open(tempfile.mkstemp()[1], "w"))

    def get(self, query=""):
        return self.client.get(f"/api/v1/products/{query}").data["results"]

    def test_filter_by_category_and_sale(self):
        results = self.get("?category=shoes&sale=1")
        self.assertEqual([p["name"] for p in results], ["Street Court Sneaker"])

    def test_price_filter_and_sorting_use_the_sale_price(self):
        results = self.get("?max_price=10000&sort=price_low")
        self.assertEqual([p["name"] for p in results], ["Sideline Cap", "Court Mesh Shorts"])

    def test_sold_out_size_and_colour_is_not_listed(self):
        Variant.objects.filter(size="XL", colour="Navy").update(stock_qty=0)
        self.assertEqual(self.get("?size=XL&colour=Navy"), [])

    def test_sale_price_is_what_the_customer_pays(self):
        variant = Product.objects.get(name="Sideline Cap").variants.first()
        self.assertEqual(variant.price, 5000)

    def test_filter_choices(self):
        data = self.client.get("/api/v1/products/choices/").data
        self.assertEqual(data["sizes"][:4], ["S", "M", "L", "XL"])
