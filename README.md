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
https://inventory-management-system-r6o8.onrender.com/

The database file `inventory.db` is created automatically.

## Project Objective

The primary objective is to reduce manual inventory management efforts, improve record accuracy, and provide a convenient digital solution for handling everyday stock-related activities.

Project Type: Academic / Web Development Project

## System Workflow

The Inventory Management System follows a simple and structured workflow:

The user opens the web application through the browser.

The frontend communicates with the Flask backend.

Flask processes user requests and performs the required operations.

## API Functionality

The backend provides REST-style JSON endpoints to perform inventory operations, including:

Retrieving product information.

Adding new inventory records.

Updating existing product details.

Removing products from the database.

Modifying stock quantities.

Fetching dashboard statistics.

## Conclusion

The Inventory Management System demonstrates how modern web technologies can be combined to create a simple, practical, and efficient inventory solution. It provides an organized approach to product management, stock monitoring, and inventory tracking while offering a foundation for future improvements.
SQLite stores and retrieves product and inventory information.

Updated information is displayed on the dashboard.

Users can manage products, monitor stock levels, and track inventory value.
