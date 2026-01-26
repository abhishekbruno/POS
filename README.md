# POS System – Nutonium

A **Point of Sale (POS) system** developed as part of the **Nutonium – Hyperlocal Social Commerce Platform**. This project focuses on digitizing offline retail billing and inventory management, enabling real-time stock updates that can be synced with online platforms.

---

## 📌 Project Overview

The POS system acts as the **core inventory and billing engine** for Nutonium. It allows retail shop owners to manage products, generate bills, and automatically update inventory after each sale. These updates can later be exposed to Nutonium’s platform to provide real-time stock visibility to customers and suppliers.

---

## 🧩 Features

* 🧾 Billing and invoice generation
* 📦 Product and inventory management
* 🔄 Automatic stock update after sales
* 🌐 Backend APIs for frontend integration
* 🏪 Designed for local retail shop usage

---

## 🛠 Tech Stack

### Frontend

* React
* HTML, CSS, JavaScript

### Backend

* Node.js
* Express.js
* SQLite (local database)

---

## 📁 Project Structure

```
POS/
├── backend/        # Backend server, database, APIs
│   ├── server.js
│   ├── package.json
│   └── pos.db
│
├── frontend/       # React-based POS UI
│   ├── src/
│   ├── public/
│   └── package.json
│
└── .gitignore
```

---

## 🚀 How to Run the Project Locally

### 1️⃣ Clone the repository

```bash
git clone https://github.com/abhishekbruno/POS.git
cd POS
```

### 2️⃣ Run the Backend

```bash
cd backend
npm install
npm start
```

The backend server will start on the configured port (e.g., `http://localhost:5000`).

---

### 3️⃣ Run the Frontend

```bash
cd frontend
npm install
npm start
```

The POS UI will open in your browser (usually at `http://localhost:3000`).

---

## 🔄 POS Workflow

1. Shop owner adds products to the system
2. Products appear in the POS billing interface
3. Items are added to cart and billed
4. Inventory is reduced automatically after sale
5. Updated stock can be synced with Nutonium platform

---

## 🌍 Role in Nutonium Platform

This POS system serves as the **inventory backbone** for Nutonium:

* Provides real-time stock data
* Enables preorder and availability checks
* Helps suppliers identify demand gaps
* Bridges offline retail with online commerce

---

## 🎯 Future Enhancements

* User authentication for shop owners
* Cloud database integration
* Webhook-based inventory sync
* Analytics dashboard
* Multi-store support

---

## 👨‍💻 Author

**Abhishek Bruno**
BTech Computer Science Student
GitHub: [https://github.com/abhishekbruno](https://github.com/abhishekbruno)

---

## 📄 License

This project is developed for academic and learning purposes.
