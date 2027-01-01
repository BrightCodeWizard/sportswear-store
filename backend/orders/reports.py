from django.contrib import admin
from django.contrib.admin.views.decorators import staff_member_required
from django.db.models import F, Sum
from django.shortcuts import render
from django.utils import timezone

from catalog.models import Variant
from payments.models import Payment

from .models import Order, OrderItem

SOLD = ["paid", "packed", "shipped", "delivered"]
LOW_STOCK = 5


def cedis(pesewas):
    return f"GHS {(pesewas or 0) / 100:,.2f}"


@staff_member_required  # only shop staff can open this
def reports(request):
    sold = Order.objects.filter(status__in=SOLD)
    month_start = timezone.localtime().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    best_sellers = (
        OrderItem.objects.filter(order__status__in=SOLD)
        .values("name", "size", "colour")
        .annotate(units=Sum("quantity"), money=Sum(F("unit_price") * F("quantity")))
        .order_by("-units")[:5]
    )
    context = {
        **admin.site.each_context(request),
        "title": "Shop reports",
        "sales_all": cedis(sold.aggregate(t=Sum("total"))["t"]),
        "sales_month": cedis(sold.filter(created_at__gte=month_start).aggregate(t=Sum("total"))["t"]),
        "orders_sold": sold.count(),
        "to_pack": Order.objects.filter(status="paid").count(),
        "attention": Payment.objects.filter(needs_attention=True).count(),
        "best_sellers": [{**row, "money": cedis(row["money"])} for row in best_sellers],
        "low_stock": Variant.objects.filter(stock_qty__lte=LOW_STOCK, product__is_active=True)
        .select_related("product")
        .order_by("stock_qty"),
    }
    return render(request, "orders/reports.html", context)


