from django.contrib import admin

from .models import Order, OrderItem, OrderUpdate


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = ["variant", "name", "size", "colour", "unit_price", "quantity"]

    def has_add_permission(self, request, obj=None):
        return False


class OrderUpdateInline(admin.TabularInline):
    model = OrderUpdate
    extra = 0
    can_delete = False
    readonly_fields = ["status", "created_at"]

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "status", "total", "created_at"]
    list_filter = ["status"]
    readonly_fields = ["user", "subtotal", "delivery_fee", "total", "created_at"]
    inlines = [OrderItemInline, OrderUpdateInline]

    def has_add_permission(self, request):
        return False