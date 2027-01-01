from django.contrib import admin

from .models import Brand, Category, Product, ProductImage, Variant



# Register your models here.
@admin.register(Category, Brand)
class NameAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}


class VariantInline(admin.TabularInline):
    model = Variant
    extra = 1


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "brand", "category", "base_price", "sale_price", "is_active"]
    list_filter = ["category", "brand", "is_active"]
    search_fields = ["name"]
    prepopulated_fields = {"slug": ("name",)}
    inlines = [VariantInline, ProductImageInline]