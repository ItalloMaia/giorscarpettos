# Gior Scarpetto's Cosmetics — Website Prototype
## Setup & Run (VS Code)

### 1. Install Python dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the server
```bash
python app.py
```

### 3. Open in browser
```
http://localhost:5000
```

---

## Project Structure
```
giorscarpettos/
├── app.py                  # Flask server + product data
├── requirements.txt        # Dependencies
├── templates/
│   ├── base.html           # Layout: navbar, cart, footer
│   ├── index.html          # Homepage (hero, products, banners)
│   ├── products.html       # Full catalog with filter
│   └── product_detail.html # Single product page
└── static/
    ├── css/main.css        # All styles — luxury dark/gold
    ├── js/main.js          # Cursor, cart, animations
    └── images/             # Product photos + logo
```

## Customization
- **Add products**: Edit the `PRODUCTS` list in `app.py`
- **Change prices**: Edit `"price"` field per product
- **Colors**: Edit CSS variables in `main.css` (`:root`)
- **Images**: Drop new images in `static/images/`
