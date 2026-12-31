from django.contrib import admin

from .models import Payment

# Register your models here.
@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["reference", "order", "amount", "status", "needs_attention", "created_at"]
    list_filter = ["status", "needs_attention"]
    readonly_fields = ["order", "reference", "amount", "status", "created_at", "paid_at"]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False