from symtable import Class

from django.db import models

# Create your models here.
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
    is_active = models.BooleanField(default=True) 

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
    def __str__(self):
        return f"{self.product.name} ({self.size}, {self.colour})"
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

        def __str__(self):
            return f"{self.product} ({self.size}, {self.colour})"