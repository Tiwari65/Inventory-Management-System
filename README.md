# Inventory Management System

A beginner-friendly full-stack Inventory Management System built with:

- Frontend: HTML, CSS, JavaScript
- Backend: Python Flask
- Database: SQLite
- API: REST-style JSON endpoints

## Features

- Dashboard statistics
- Add products
- Edit products
- Delete products
- Search products
- Category filter
- Inventory status
- Increase/decrease stock
- Low-stock and out-of-stock indicators
- Inventory value calculation
- Responsive UI
- SQLite persistence

## Run locally

### 1. Create a virtual environment

Windows:
```bash
python -m venv venv
venv\Scripts\activate
```

macOS/Linux:
```bash
python3 -m venv venv
source venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Start the server

```bash
python app.py
```

### 4. Open the application

Go to:
[http://127.0.0.1:5000](https://inventory-management-system-r6o8.onrender.com/)

The database file `inventory.db` is created automatically.
