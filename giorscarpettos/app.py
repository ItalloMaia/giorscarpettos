from flask import Flask, render_template, jsonify, request, session
import os, secrets

app = Flask(__name__)
app.secret_key = secrets.token_hex(32)

PRODUCTS = [
    {
        "id": 1,
        "name": "Crown Black",
        "subtitle": "Color-Correcting Treatment Mask",
        "line": "CROWN",
        "price": 49.90,
        "size": "500ml / 16.9 fl.oz",
        "description": "A luxurious color-correcting mask enriched with Shea Butter and Calamus Oil. Designed to neutralize unwanted tones, restore depth, and deliver intense shine to dark hair.",
        "ingredients": "Shea Butter & Calamus Oil",
        "benefits": ["Deep color correction", "Intense hydration", "Frizz control", "Long-lasting shine"],
        "image": "crown_black_nobg.png",
        "badge": "Best Seller",
        "bg_gradient": "linear-gradient(135deg,#0a0a0a 0%,#1a1a2e 50%,#16213e 100%)",
        "accent": "#c9a84c",
    },
    {
        "id": 2,
        "name": "Crown Blue",
        "subtitle": "Color-Correcting Treatment Mask",
        "line": "CROWN",
        "price": 49.90,
        "size": "500ml / 16.9 fl.oz",
        "description": "A stunning blue toning mask with Shea Butter and Grape Seed Oil. Eliminates brassy yellow tones, brightens blonde and silver hair with a pearlescent, salon-worthy finish.",
        "ingredients": "Shea Butter & Grape Seed Oil",
        "benefits": ["Brass neutralization", "Brightens blonde & silver", "Deep nourishment", "Silky texture"],
        "image": "crown_blue_nobg.png",
        "badge": "New",
        "bg_gradient": "linear-gradient(135deg,#0d1b4b 0%,#1a2f7a 50%,#0a1232 100%)",
        "accent": "#7ab3ff",
    },
    {
        "id": 3,
        "name": "Helio Step 01",
        "subtitle": "Porosity Repair Serum",
        "line": "HELIO",
        "price": 39.90,
        "size": "60ml / 1.5 fl.oz",
        "description": "A cutting-edge porosity repair serum that primes hair for treatment while protecting against sea and pool damage. The first step to perfectly balanced, healthy hair.",
        "ingredients": "Advanced Porosity Complex",
        "benefits": ["Repairs porosity", "Pre-treatment primer", "Sea & pool protection", "Seals cuticles"],
        "image": "helio_step01_nobg.png",
        "badge": "Professional",
        "bg_gradient": "linear-gradient(135deg,#0d3b2e 0%,#1a6b4a 50%,#0a2e22 100%)",
        "accent": "#c9a84c",
    },
    {
        "id": 4,
        "name": "Helio Pre & Post",
        "subtitle": "Defense Elixir",
        "line": "HELIO",
        "price": 39.90,
        "size": "60ml / 1.5 fl.oz",
        "description": "A dual-action defense elixir providing thermal protection before styling and sea & pool defense after. Shields every strand from environmental and heat damage.",
        "ingredients": "Thermal Protection Complex",
        "benefits": ["Thermal protection", "Sea & pool defense", "Pre & post use", "Environmental shield"],
        "image": "helio_prepost_nobg.png",
        "badge": "New",
        "bg_gradient": "linear-gradient(135deg,#0d3b2e 0%,#1a6b4a 50%,#0a2e22 100%)",
        "accent": "#c9a84c",
    },
    {
        "id": 5,
        "name": "Black Pearl Leave-In",
        "subtitle": "Finishing Spray & Thermal Protection",
        "line": "BLACK PEARL",
        "price": 34.90,
        "size": "200ml / 6.76 fl.oz",
        "description": "A luxurious finishing spray with Argan Oil, Vitamin E and Chamomile Extract. Seals the cuticle, adds brilliant shine and protects against heat up to 230°C — the perfect final touch.",
        "ingredients": "Argan Oil, Vitamin E & Chamomile Extract",
        "benefits": ["Thermal protection 230°C", "Brilliant finishing spray", "Argan Oil nourishment", "Seals the cuticle"],
        "image": "black_pearl_leavein_nobg.png",
        "badge": "New",
        "bg_gradient": "linear-gradient(135deg,#100808 0%,#1f1010 50%,#2a1515 100%)",
        "accent": "#c9856c",
    },
]

PROD_MAP = {p["id"]: p for p in PRODUCTS}


def get_cart():
    return session.setdefault("cart", {})


@app.route("/")
def index():
    return render_template("index.html", products=PRODUCTS)


@app.route("/products")
def products():
    return render_template("products.html", products=PRODUCTS)


@app.route("/product/<int:pid>")
def product_detail(pid):
    product = PROD_MAP.get(pid)
    if not product:
        return "Product not found", 404
    return render_template("product_detail.html", product=product, products=PRODUCTS)


@app.route("/api/cart/add", methods=["POST"])
def cart_add():
    data = request.get_json(force=True)
    pid  = str(data.get("product_id", ""))
    qty  = int(data.get("quantity", 1))
    cart = get_cart()
    cart[pid] = cart.get(pid, 0) + qty
    session.modified = True
    return jsonify({"success": True, "cart_count": sum(cart.values())})


@app.route("/api/cart/remove", methods=["POST"])
def cart_remove():
    data = request.get_json(force=True)
    pid  = str(data.get("product_id", ""))
    cart = get_cart()
    cart.pop(pid, None)
    session.modified = True
    return jsonify({"success": True, "cart_count": sum(cart.values())})


@app.route("/api/cart")
def cart_get():
    cart  = get_cart()
    items = []
    total = 0.0
    for pid, qty in cart.items():
        p = PROD_MAP.get(int(pid))
        if p:
            sub = round(p["price"] * qty, 2)
            total += sub
            items.append({**p, "quantity": qty, "subtotal": sub})
    return jsonify({"items": items, "total": round(total, 2), "count": sum(cart.values())})


if __name__ == "__main__":
    print("\n✨  Gior Scarpetto's Cosmetics")
    print("🌐  http://localhost:5000\n")
    app.run(debug=True, port=5000)
