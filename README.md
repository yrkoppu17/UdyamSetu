# UdyamSetu — MSME Collaborative Inventory & Logistics Platform (Python + Flask + MySQL)

**UdyamSetu** is a modular full-stack **Python (Flask + Flask Blueprints + PyMySQL + Jinja2 + MySQL)** web application enabling Micro, Small, and Medium Enterprises (MSMEs), Cluster Managers, Logistics Partners, Warehouse Managers, and Platform Administrators to manage private inventory, selectively publish surplus stock via **"Share with Everyone"**, coordinate shared storage capacity and cluster freight pooling, and operate dynamically in **13 Indian languages** (including right-to-left Urdu support).

---

## 1. Project Structure

```text
UdyamSetu/
├── run.py                      # Application entry point (http://127.0.0.1:5000)
├── start.bat                   # Windows bootstrapper: creates .venv, installs requirements, launches run.py
├── .env.example                # Environment variable template (Flask secret + MySQL credentials)
├── .gitignore                  # Excludes .env, .venv/, __pycache__/, logs, and archives
├── README.md                   # Architecture, MySQL setup instructions, and account credentials
├── database/
│   ├── schema.sql              # Complete 18-table InnoDB UTF8MB4 schema with foreign keys & indexes
│   └── seed.sql                # Pre-seeded 8 accounts (salted scrypt hashes), MSMEs, inventory, & cluster ledger
├── backend/
│   ├── __init__.py             # Flask app factory (create_app), template & static configuration
│   ├── config.py               # .env loader (FLASK_SECRET_KEY, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD)
│   ├── requirements.txt        # Python dependencies (Flask, PyMySQL, python-dotenv, cryptography)
│   ├── routes/                 # Modular Flask Blueprints (pages + 11 REST API modules)
│   │   ├── pages.py            # / (Jinja2 shell)
│   │   ├── auth.py             # /api/auth (me, login, register, logout)
│   │   ├── bootstrap.py        # /api/bootstrap (strictly role-scoped dashboard & marketplace state)
│   │   ├── inventory.py        # /api/inventory (create, edit, delete, adjust, share_toggle, set_surplus)
│   │   ├── stock_requests.py   # /api/stock-requests (create, approve, reject, cancel, advance)
│   │   ├── warehouses.py       # /api/warehouses (create, update, request, decide)
│   │   ├── logistics.py        # /api/logistics (offer_create, offer_update, offer_delete, book, join, status)
│   │   ├── procurement.py      # /api/procurement (create, join_group)
│   │   ├── notifications.py    # /api/notifications (read, read_all)
│   │   ├── users.py            # /api/users (language, profile, privacy)
│   │   ├── admin.py            # /api/admin (toggle_status, create_user, cluster_msme_status, reset_seed)
│   │   └── documents.py        # /api/documents (save)
│   ├── services/
│   │   ├── seed_service.py     # Programmatic auto-seed & baseline reset service
│   │   └── transfer_service.py # Reserved surplus calculation, stock transfer completion, private-toggle cleanup
│   └── utils/
│       ├── db.py               # PyMySQL DictCursor connections, auto DB/schema initialization, transaction manager
│       ├── security.py         # Werkzeug scrypt password hashing, Flask + MySQL sessions, RBAC decorators
│       └── helpers.py          # JSON response helpers, ID generators, notifications, activity logs
└── frontend/
    ├── templates/
    │   └── index.html          # Jinja2 main entry shell
    └── static/
        ├── css/styles.css      # Responsive enterprise light/dark CSS + logical RTL properties + A4 print styles
        └── js/
            ├── app.js          # Role dashboards, workflows, marketplace sorting/filtering, charts, A4 PDF export
            └── i18n/           # 13 Indian language dictionaries (592 keys each) + RTL engine
```

---

## 2. Database Setup (MySQL / XAMPP / MySQL Server 8.0)

### Step 1: Start MySQL
- Start **MySQL** via the **XAMPP Control Panel** (configured on port `3307`, or MySQL Server 8.0 on port `3306` if adjusted in `.env`).

### Step 2: Configure `.env`
Copy `.env.example` to `.env` and update values if needed:
```env
FLASK_SECRET_KEY=change_this_secret_key
DB_HOST=localhost
DB_PORT=3307
DB_NAME=udyamsetu
DB_USER=root
DB_PASSWORD=
```
*(Set `DB_PASSWORD` to match your local MySQL root password; leave blank for default XAMPP MySQL.)*

### Step 3: Initialize MySQL Database
You have two options:
- **Option A — Automatic initialization (Zero Manual SQL Required):**
  Simply launch `python run.py`. On the first request, `backend/utils/db.py` automatically creates the `udyamsetu` database (`utf8mb4_unicode_ci`) if missing, executes `database/schema.sql`, and populates initial data via `backend/services/seed_service.py`.
- **Option B — Manual phpMyAdmin / MySQL CLI import:**
  1. Import `database/schema.sql` to create the `udyamsetu` database and all **18** tables with foreign keys and indexes.
  2. Import `database/seed.sql` to populate all 5 roles, `CL-TG-01` cluster, 8 salted-hash user accounts, 24 inventory items, warehouses, requests, fleet offers, deliveries, procurement requirements, notifications, and audit activities.

---

## 3. Installing Dependencies & Running the Application

### Windows One-Click Startup
Double-click `start.bat` (automatically prepares `.env`, creates `.venv`, installs `backend/requirements.txt`, and runs `python run.py`).

### Manual Startup
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
python run.py
```
Open **`http://127.0.0.1:5000`** in your browser.

*(Note: When running `python run.py` inside a terminal without an active `.venv`, `run.py` also checks whether `.venv` exists locally and delegates automatically if global packages are absent.)*

---

## 4. Seeded User Login Credentials

> Every user has a unique user ID, unique email, unique salted `scrypt` password hash in MySQL, and strict server-side RBAC permissions. Credentials are **never** exposed on the login page.

| User Name | Role | Organization | Email | Password |
|---|---|---|---|---|
| Vikram Sharma | Admin | UdyamSetu Platform Administration | `admin@udyamsetu-demo.in` | `UdyamAdmin$2026` |
| Ravi Kumar | MSME Owner | Apex Packaging Industries | `ravi.kumar@apexpack-demo.in` | `ApexPack@9849` |
| Sana Fatima | MSME Owner | Metro Components | `sana.fatima@metrocomp-demo.in` | `MetroComp#4431` |
| Anil Reddy | MSME Owner | Greenfield Manufacturing | `anil.reddy@greenfield-demo.in` | `GreenMfg$7742` |
| Meera Nair | Cluster Manager | Cluster Office – Telangana MSME Cluster | `meera.nair@telanganacluster-demo.org` | `ClusterMgr@6700` |
| Karthik Rao | Logistics Partner | Prime Logistics Services | `dispatch@primelogistics-demo.in` | `PrimeLogi#6621` |
| Suresh Babu | Warehouse Manager | Apex Annex Dry Storage Bay (`WH-201`) | `warehouse.apex@udyamsetu-demo.in` | `WhApex@2010` |
| Deepak Verma | Warehouse Manager | Metro Covered Pallet Yard (`WH-202`) | `warehouse.metro@udyamsetu-demo.in` | `WhMetro#2020` |

---

## 5. Key Capabilities & Security Guarantees

1. **Private-by-Default MSME Stock Sharing:** Every inventory item defaults to private (`is_shared = 0`) and is excluded from SQL Marketplace queries, cross-MSME bootstrap payloads, search dropdowns, and stock request endpoints for other MSMEs. Enabling **"Share with Everyone"** makes surplus discoverable; disabling it hides the listing immediately and cancels open pending requests with notifications.
2. **Marketplace Search, Filters & Sorting:** Browse explicitly shared inventory by search keyword, category, location, minimum quantity, card/table layout toggle, and sort order (`Recommended`, `Highest Quantity`, `Lowest Quantity`, `Name A–Z`).
3. **Strict Server-Side RBAC & Sessions:** Protected Blueprint routes enforce role decorators (`@require_auth`) and MySQL-backed Flask sessions (`sessions` table validation). Deactivating a user as Admin immediately revokes active sessions (`401`) and blocks future logins (`403`).
4. **13 Indian Languages + Urdu RTL:** Real-time switching across English, Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, and Urdu (`dir="rtl"`) with per-user database persistence (`users.preferred_lang`).
