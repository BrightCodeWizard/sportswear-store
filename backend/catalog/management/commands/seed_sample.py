"""Adds sample products with drawn placeholder pictures.

    python manage.py seed_sample

Safe to run twice: products that already exist are left alone.
"""
import io

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from catalog.models import Brand, Category, Product, ProductImage, Variant

COLOURS = {
    "Black": "#1c1c1c", "White": "#fbfbfb", "Green": "#157f3b",
    "Grey": "#8d9096", "Navy": "#1f2a44", "Sand": "#cdb99a",
}
APPAREL = ["S", "M", "L", "XL"]
SHOES = ["40", "41", "42", "43", "44"]

# name, category, price, sale price, colours, sizes, rating, number of ratings
PRODUCTS = [
    ("Stride Training Tee", "Tops", 12000, None, ["Black", "White"], APPAREL, 4.5, 32),
    ("Coast Oversized Hoodie", "Tops", 32000, 25000, ["Sand", "Grey"], APPAREL, 4.7, 58),
    ("Match Day Jersey", "Jerseys", 25000, None, ["White", "Green"], APPAREL, 4.8, 74),
    ("Away Day Jersey", "Jerseys", 25000, 19000, ["Navy", "Black"], APPAREL, 4.2, 21),
    ("Tempo Running Shorts", "Shorts", 11000, None, ["Black", "Navy"], APPAREL, 4.1, 17),
    ("Court Mesh Shorts", "Shorts", 13000, 9500, ["Grey", "Green"], APPAREL, 3.9, 12),
    ("Harbour Running Shoe", "Shoes", 65000, None, ["White", "Black"], SHOES, 4.6, 45),
    ("Street Court Sneaker", "Shoes", 58000, 45000, ["White", "Sand"], SHOES, 4.4, 39),
    ("Everyday Gym Bag", "Accessories", 22000, None, ["Black", "Green"], ["One size"], 4.3, 26),
    ("Sideline Cap", "Accessories", 7000, 5000, ["Black", "Sand"], ["One size"], 4.0, 15),
]


def drawing(kind, colour, detail=False):
    """A simple flat drawing that stands in for a real photo."""
    image = Image.new("RGB", (900, 1100), "#f1f1ef")
    draw = ImageDraw.Draw(image)
    fill = COLOURS[colour]
    edge = "#b9b9b6"

    def shape(points):
        draw.polygon(points, fill=fill, outline=edge)

    if kind in ("Tops", "Jerseys"):
        shape([(270, 220), (380, 180), (450, 230), (520, 180), (630, 220), (790, 390),
               (690, 490), (630, 430), (630, 900), (270, 900), (270, 430), (210, 490), (110, 390)])
    elif kind == "Shorts":
        shape([(260, 300), (640, 300), (720, 800), (500, 820), (450, 560), (400, 820), (180, 800)])
    elif kind == "Shoes":
        shape([(130, 610), (250, 470), (400, 520), (520, 620), (760, 670), (790, 750), (130, 750)])
        draw.rectangle([130, 750, 790, 800], fill="#dcdcd8", outline=edge)
    elif "Bag" in kind:
        draw.arc([320, 300, 580, 620], 180, 360, fill=edge, width=24)
        draw.rounded_rectangle([160, 450, 740, 800], radius=60, fill=fill, outline=edge)
    else:  # cap
        draw.pieslice([230, 350, 640, 780], 180, 360, fill=fill, outline=edge)
        draw.rounded_rectangle([430, 540, 780, 610], radius=30, fill=fill, outline=edge)

    if detail:  # a close-up for the gallery
        image = image.crop((225, 275, 675, 825)).resize((900, 1100))
    buffer = io.BytesIO()
    image.save(buffer, "PNG")
    return ContentFile(buffer.getvalue())


def named(model, name):
    found = model.objects.filter(name__iexact=name).first()
    return found or model.objects.create(name=name, slug=name.lower())


class Command(BaseCommand):
    help = "Add sample products and placeholder pictures"

    def handle(self, *args, **options):
        brand = named(Brand, "TTJ")
        added = 0
        for name, kind, price, sale, colours, sizes, rating, count in PRODUCTS:
            slug = "sample-" + name.lower().replace(" ", "-")
            if Product.objects.filter(slug=slug).exists():
                continue
            product = Product.objects.create(
                name=name,
                slug=slug,
                brand=brand,
                category=named(Category, kind),
                base_price=price,
                sale_price=sale,
                rating=rating,
                rating_count=count,
                description=f"{name} from TTJ. Sample description: comfortable, hard-wearing "
                            "and made for training and everyday wear.",
            )
            for c, colour in enumerate(colours):
                for s, size in enumerate(sizes):
                    Variant.objects.create(
                        product=product,
                        sku=f"S{product.pk}-{c}-{s}",
                        size=size,
                        colour=colour,
                        stock_qty=0 if (c == 1 and s == 0 and len(sizes) > 1) else 8,
                    )
            shape_kind = name if kind == "Accessories" else kind
            pictures = [(colours[0], False), (colours[1], False), (colours[0], True)]
            for number, (colour, detail) in enumerate(pictures):
                photo = ProductImage(product=product, is_primary=number == 0)
                photo.image.save(f"{slug}-{number}.png", drawing(shape_kind, colour, detail))
            added += 1
        self.stdout.write(self.style.SUCCESS(f"Added {added} sample products."))
