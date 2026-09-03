from flask import Flask, render_template, request, jsonify, redirect, url_for
import sqlite3
from pathlib import Path

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("inventory.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 0,
            price REAL NOT NULL DEFAULT 0,
            supplier TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    count = conn.execute("SELECT COUNT(*) FROM products").fetchone()[0]
    if count == 0:
        conn.executemany("""
            INSERT INTO products
            (product_code, name, category, quantity, price, supplier)
            VALUES (?, ?, ?, ?, ?, ?)
        """, [
            ("P001", "Laptop", "Electronics", 15, 55000, "Dell India"),
            ("P002", "Keyboard", "Accessories", 35, 1200, "HP India"),
            ("P003", "Mouse", "Accessories", 8, 700, "Logitech"),
            ("P004", "Monitor", "Electronics", 20, 15000, "Samsung")
        ])
    conn.commit()
    conn.close()


@app.route("/")
def index():
    return render_template("index.html")


@app.get("/api/products")
def get_products():
    conn = get_db()
    rows = conn.execute("SELECT * FROM products ORDER BY id DESC").fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])


@app.post("/api/products")
def add_product():
    data = request.get_json(silent=True) or {}
    required = ["product_code", "name", "category", "quantity", "price", "supplier"]
    if any(str(data.get(k, "")).strip() == "" for k in required):
        return jsonify({"error": "All fields are required."}), 400

    try:
        quantity = int(data["quantity"])
        price = float(data["price"])
        if quantity < 0 or price < 0:
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({"error": "Quantity and price must be valid non-negative numbers."}), 400

    conn = get_db()
    try:
        conn.execute("""
            INSERT INTO products
            (product_code, name, category, quantity, price, supplier)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            data["product_code"].strip(),
            data["name"].strip(),
            data["category"].strip(),
            quantity,
            price,
            data["supplier"].strip()
        ))
        conn.commit()
        product_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
        return jsonify(dict(row)), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Product code already exists."}), 409
    finally:
        conn.close()


@app.put("/api/products/<int:product_id>")
def update_product(product_id):
    data = request.get_json(silent=True) or {}
    required = ["product_code", "name", "category", "quantity", "price", "supplier"]
    if any(str(data.get(k, "")).strip() == "" for k in required):
        return jsonify({"error": "All fields are required."}), 400

    try:
        quantity = int(data["quantity"])
        price = float(data["price"])
        if quantity < 0 or price < 0:
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({"error": "Quantity and price must be valid non-negative numbers."}), 400

    conn = get_db()
    try:
        cur = conn.execute("""
            UPDATE products
            SET product_code=?, name=?, category=?, quantity=?, price=?, supplier=?
            WHERE id=?
        """, (
            data["product_code"].strip(),
            data["name"].strip(),
            data["category"].strip(),
            quantity,
            price,
            data["supplier"].strip(),
            product_id
        ))
        if cur.rowcount == 0:
            return jsonify({"error": "Product not found."}), 404
        conn.commit()
        row = conn.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone()
        return jsonify(dict(row))
    except sqlite3.IntegrityError:
        return jsonify({"error": "Product code already exists."}), 409
    finally:
        conn.close()


@app.delete("/api/products/<int:product_id>")
def delete_product(product_id):
    conn = get_db()
    cur = conn.execute("DELETE FROM products WHERE id=?", (product_id,))
    conn.commit()
    conn.close()
    if cur.rowcount == 0:
        return jsonify({"error": "Product not found."}), 404
    return jsonify({"message": "Product deleted successfully."})


@app.patch("/api/products/<int:product_id>/stock")
def change_stock(product_id):
    data = request.get_json(silent=True) or {}
    try:
        change = int(data.get("change"))
    except (TypeError, ValueError):
        return jsonify({"error": "Stock change must be an integer."}), 400

    conn = get_db()
    row = conn.execute("SELECT quantity FROM products WHERE id=?", (product_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Product not found."}), 404

    new_quantity = row["quantity"] + change
    if new_quantity < 0:
        conn.close()
        return jsonify({"error": "Stock cannot become negative."}), 400

    conn.execute("UPDATE products SET quantity=? WHERE id=?", (new_quantity, product_id))
    conn.commit()
    updated = conn.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone()
    conn.close()
    return jsonify(dict(updated))


if __name__ == "__main__":
    init_db()
    app.run(debug=True)
