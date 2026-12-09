# Deployment Guide for SmartShopBD

## Hosting Structure

Your hosting structure should be:
```
public_html/
└── smartshopbd/
    ├── assets/          # Frontend build files
    ├── .htaccess        # Main routing file
    ├── index.html       # Frontend entry point
    ├── favicon.ico
    ├── robots.txt
    └── backend/         # Backend PHP files
        ├── .htaccess
        ├── index.php
        ├── auth.php
        ├── config/
        │   └── database.php
        ├── api/
        │   ├── auth/
        │   │   └── login.php
        │   ├── categories/
        │   │   └── index.php
        │   ├── orders/
        │   │   ├── index.php
        │   │   └── customers.php
        │   ├── products/
        │   │   └── index.php
        │   └── health.php
        └── includes/
            └── SecurityManager.php
```

## Deployment Steps

### 1. Build Frontend
```bash
npm run build
```

### 2. Upload Files to Hosting

#### Frontend Files (to `public_html/smartshopbd/`)
- Copy all files from `dist/` folder to `public_html/smartshopbd/`
- Ensure `index.html` is in the root of `smartshopbd/` folder
- Copy the `.htaccess` file to `public_html/smartshopbd/`

#### Backend Files (to `public_html/smartshopbd/backend/`)
- Copy all files from `backend-php/` to `public_html/smartshopbd/backend/`
- Ensure the folder structure matches exactly

### 3. Database Configuration
The database configuration is already set up in `backend/config/database.php` with your hosting credentials:
- Host: srv830.hstgr.io
- Database: u166650156_smartshopbd
- Username: u166650156_bishal

### 4. API Endpoints
Your API will be available at:
- Base URL: `https://yourdomain.com/smartshopbd/backend/api`
- Health Check: `GET /health`
- Products: `GET /products`
- Categories: `GET /categories`
- Orders: `GET /orders`
- Auth: `POST /auth/login`

### 5. Frontend Configuration
The frontend is configured to use the API at:
`https://smart-shop-bd.bishalmondal.online/smartshopbd/backend/api`

## URL Structure
- Frontend: `https://yourdomain.com/smartshopbd/`
- API: `https://yourdomain.com/smartshopbd/backend/api/`

## Troubleshooting

### CORS Issues
If you encounter CORS issues, ensure:
1. The `.htaccess` files are properly uploaded
2. Apache mod_headers is enabled
3. The CORS headers are being set correctly

### 404 Errors
If you get 404 errors:
1. Check that all files are in the correct locations
2. Verify the `.htaccess` files are uploaded
3. Ensure Apache mod_rewrite is enabled

### Database Connection Issues
If database connection fails:
1. Verify the database credentials in `backend/config/database.php`
2. Check that the database exists and is accessible
3. Ensure the MySQL user has proper permissions

## Testing
After deployment, test the following:
1. Frontend loads at `https://yourdomain.com/smartshopbd/`
2. API health check: `https://yourdomain.com/smartshopbd/backend/api/health`
3. Admin login functionality
4. Product listing and management
5. Order creation and management 