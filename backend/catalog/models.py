from django.core.exceptions import ValidationError
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)

    class Meta:
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name


class Brand(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name="products")
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField(blank=True)
    base_price = models.PositiveIntegerField(help_text="In pesewas: GHS 250 = 25000")
    sale_price = models.PositiveIntegerField(
        null=True, blank=True, help_text="Pesewas. Fill in to put the product on sale"
    )
    # Placeholder numbers for now. Replace with real customer reviews before going live.
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    rating_count = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    def clean(self):
        if self.sale_price is not None and self.base_price is not None:
            if self.sale_price >= self.base_price:
                raise ValidationError({"sale_price": "A sale price must be lower than the normal price."})
        if self.rating is not None and not 0 <= self.rating <= 5:
            raise ValidationError({"rating": "A rating is between 0 and 5."})

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="products/")
    is_primary = models.BooleanField(default=False)

    def __str__(self):
        return f"Image of {self.product}"


class Variant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    sku = models.CharField(max_length=50, unique=True)
    size = models.CharField(max_length=20)
    colour = models.CharField(max_length=40)
    price_override = models.PositiveIntegerField(
        null=True, blank=True, help_text="Pesewas. Leave empty to use the product price"
    )
    stock_qty = models.PositiveIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["product", "size", "colour"], name="unique_size_colour_per_product"
            )
        ]

    @property
    def price(self):
        """What a customer pays today. The one place this is decided."""
        if self.product.sale_price is not None:
            return self.product.sale_price
        if self.price_override is not None:
            return self.price_override
        return self.product.base_price

    def __str__(self):
        return f"{self.product.name} ({self.size}, {self.colour})"
