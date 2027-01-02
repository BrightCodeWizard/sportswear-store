# TTJ: an online sportswear shop

TTJ is a full online shop for sportswear, with prices in Ghana cedis. Customers browse, fill a cart, order, pay with Paystack and track their order. The shop owner manages stock and orders and sees sales reports.

I built it as a portfolio project, with plans to run it as a real business later.

![TTJ landing page](docs/screenshots/landing.jpg)

## What it does

**For customers**
- Register and sign in with email and password
- Search, filter by category, size, colour, price and sale, and sort
- Choose a size and colour, add to cart and check out
- Pay with Paystack (test mode for now)
- Follow an order from pending to delivered
- Use it on a computer or a phone

**For the shop owner**
- Manage products, photos, stock and orders in the admin area
- See sales, best sellers and low stock on a reports page

## How it protects money and stock
- The server works out every price and total. It never trusts the browser.
- An old order keeps the price the customer saw when ordering.
- The last item is held for 30 minutes for the customer who ordered it first.
- A payment is checked with Paystack before an order is marked paid, and is only counted once.
- Paystack messages (webhooks) are rejected unless their signature is correct.
- Customers can only see their own orders.

## Built with
| Part | Tools |
| --- | --- |
| Server | Python, Django, Django REST Framework, JWT login |
| Database | PostgreSQL |
| Website | React, Vite |
| Payments | Paystack |

## Screenshots
The products shown are sample data.

| Shop | Product page |
| --- | --- |
| ![Shop with filters](docs/screenshots/shop.jpg) | ![Product page](docs/screenshots/product.jpg) |

| Cart | Checkout |
| --- | --- |
| ![Cart](docs/screenshots/cart.jpg) | ![Checkout](docs/screenshots/checkout.jpg) |

| My orders | Owner reports |
| --- | --- |
| ![My orders](docs/screenshots/orders.jpg) | ![Sales reports](docs/screenshots/reports.jpg) |

**On a phone**

<img src="docs/screenshots/phone.jpg" alt="TTJ on a phone" width="300">

## Run it on your computer
You need Python, Node.js and PostgreSQL. The commands are for Windows PowerShell. Start by creating an empty PostgreSQL database.

**1. Server**
```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env   # then fill in your own values
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_sample   # optional sample products
python manage.py runserver
```

**2. Website** (in a second window)
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5173. The admin area is at http://127.0.0.1:8000/admin/ and reports are at http://127.0.0.1:8000/admin/reports/.

## Tests
```powershell
cd backend
python manage.py test
```
There are 15 tests covering filters, prices, stock holds, payments, webhooks, order privacy and order status.
