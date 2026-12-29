# DBS CA1 Assignment - E-Commerce Application

## Student Information
- **Name:** [Your Name]
- **Student ID:** [Your Student ID]
- **Module:** ST0525 Database Systems
- **Assignment:** CA1 - Review and Comment Management System

## Project Overview

This is a full-stack e-commerce application for a stainless steel bottle shop with the following features:
- User authentication (login/register)
- Product browsing and filtering
- **Review Management** (Create, Read, Update, Delete)
- **Comment Management** (Hierarchical comments with nested replies)
- **Admin Dashboard** (Sales order summary with filtering and analytics)

## Technology Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcrypt

## Database Schema

### New Tables Added

#### 1. Review Table
```sql
- id (SERIAL PRIMARY KEY)
- member_id (INTEGER, FK to member)
- product_id (INTEGER, FK to product)
- rating (INTEGER, CHECK 1-5)
- review_text (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- UNIQUE constraint on (member_id, product_id)
```

#### 2. Comment Table (Hierarchical)
```sql
- id (SERIAL PRIMARY KEY)
- review_id (INTEGER, FK to review)
- member_id (INTEGER, FK to member)
- parent_comment_id (INTEGER, FK to comment, nullable)
- comment_text (TEXT)
- created_at (TIMESTAMP)
```

### Design Decisions

1. **Review Constraints:**
   - One review per member per product (enforced by UNIQUE constraint)
   - Rating constrained between 1-5 stars
   - Members can only review products from COMPLETED orders

2. **Comment Hierarchy:**
   - Self-referential foreign key enables nested comments
   - NULL parent_comment_id indicates top-level comment
   - Cascade delete ensures data integrity

3. **Business Logic:**
   - Review author cannot create top-level comments on own review
   - Review author can reply to others' comments
   - Only comment/review owners can delete their own content

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

### Database Setup

1. **Create Database:**
```bash
psql -U postgres
CREATE DATABASE ecommerce;
\q
```

2. **Run Table Creation Scripts (in order):**
```bash
psql -U postgres -d ecommerce -f CreateDbTable.sql
psql -U postgres -d ecommerce -f ReviewAndCommentTables.sql
```

3. **Seed Initial Data:**
```bash
psql -U postgres -d ecommerce -f SeedData.sql
```

4. **Create Functions and Stored Procedures:**
```bash
psql -U postgres -d ecommerce -f functions_&_stored_procedures.sql
```

**OR** you can run the individual function files:
```bash
psql -U postgres -d ecommerce -f ReviewStoredProceduresAndFunctions.sql
psql -U postgres -d ecommerce -f CommentStoredProceduresAndFunctions.sql
psql -U postgres -d ecommerce -f DashboardStoredFunction.sql
```

### Application Setup

1. **Install Dependencies:**
```bash
npm install
```

2. **Configure Environment Variables:**

Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=ecommerce

JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=24h

PORT=3000
```

3. **Start the Application:**
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

4. **Access the Application:**

Open your browser and navigate to:
```
http://localhost:3000
```

## Default User Accounts

### Admin Account
- **Username:** admin
- **Password:** Password1!
- **Role:** Admin (can access dashboard)

### Customer Accounts
- **Username:** johnsmith, janetaylor, mikewong, etc.
- **Password:** Password1! (same for all)
- **Role:** User (can create reviews and comments)

## Features Implementation

### 1. Review Management

#### Create Review
- **Page:** `/review/create`
- **Features:**
  - Star rating system (1-5 stars)
  - Text review (optional)
  - Eligibility validation (must have completed order)
  - Prevents duplicate reviews

#### Retrieve All Reviews
- **Page:** `/review/retrieve/all`
- **Features:**
  - Lists all user's reviews
  - Shows product name, rating, review text
  - Update and Delete buttons for each review

#### Update Review
- **Page:** `/review/update`
- **Features:**
  - Pre-populated form with existing data
  - Interactive star rating
  - Ownership validation

#### Delete Review
- **Page:** `/review/delete`
- **Features:**
  - Confirmation dialog
  - Cascades to delete all associated comments
  - Warning message about irreversible action

### 2. Comment Management

#### View Comments
- **Page:** `/product/retrieve`
- **Features:**
  - Modal dialog showing product reviews
  - Hierarchical comment display with indentation
  - Shows comment author and timestamp

#### Create Comment
- **Features:**
  - Top-level comments on others' reviews
  - Reply to any comment (creates nested structure)
  - Business logic prevents review authors from top-level commenting

#### Delete Comment
- **Features:**
  - Only owner can delete
  - Cascades to delete all replies
  - Confirmation dialog

### 3. Admin Dashboard

#### Sales Order Summary
- **Page:** `/admin/dashboard/salesOrderSummary`
- **Features:**
  - **Filtering:**
    - Date range (start/end date)
    - Gender (Male/Female)
    - Product category
    - Order status (COMPLETED/CANCELLED/PACKING)
  - **Sorting:**
    - Order date (asc/desc)
    - Total amount (asc/desc)
    - Customer name (asc/desc)
    - Quantity (asc/desc)
  - **Statistics Cards:**
    - Total Orders
    - Total Revenue
    - Total Customers
    - Average Order Value
  - **Export:**
    - CSV download with filtered data

## API Endpoints

### Review Endpoints
```
POST   /api/review/create
PUT    /api/review/update/:id
DELETE /api/review/delete/:id
GET    /api/review/retrieve/all
GET    /api/review/retrieve/:id
GET    /api/review/product/:productId
```

### Comment Endpoints
```
POST   /api/comment/create
GET    /api/comment/retrieve/:reviewId
GET    /api/comment/retrieve-flat/:reviewId
GET    /api/comment/retrieve-tree/:reviewId
DELETE /api/comment/delete/:id
GET    /api/comment/:id
GET    /api/comment/count/:reviewId
```

### Dashboard Endpoints (Admin Only)
```
GET /api/dashboard/sales-order-summary
GET /api/dashboard/stats
GET /api/dashboard/categories
GET /api/dashboard/top-products
GET /api/dashboard/sales-by-gender
GET /api/dashboard/export-csv
GET /api/dashboard/trends
GET /api/dashboard/status-distribution
```

## Database Procedures and Functions

### Review Procedures and Functions
- `create_review(member_id, product_id, rating, review_text)` procedure
- `update_review(review_id, member_id, rating, review_text)` procedure
- `delete_review(review_id, member_id)` procedure
- `get_reviews(member_id)`
- `get_reviews_by_product(product_id)`

### Comment Procedures and Functions
- `create_comment(review_id, member_id, comment_text, parent_comment_id)` procedure
- `get_comments(review_id)` - Returns hierarchical structure using recursive CTE
- `get_comments_flat(review_id)` - Returns flat list
- `delete_comment(comment_id, member_id)` procedure
- `get_comment_count_by_review(review_id)`

### Dashboard Functions
- `get_sale_order_summary(filters, sort_by, limit, offset)`
- `get_sale_order_summary_stats(filters)`
- `get_product_categories()`
- `get_top_products(start_date, end_date, limit, sort_by)`
- `get_sales_by_gender(start_date, end_date)`

## Testing Guide

### 1. Test Review Management

#### Create Review Test
1. Login as `johnsmith` / `Password1!`
2. Navigate to Products page
3. Click "Write a Review" for a product
4. Select star rating and enter review text
5. Click "Create Review"
6. **Expected:** Success message, redirects to all reviews

#### Validation Tests
1. Try to review a product not in completed orders
   - **Expected:** Error message "You can only review products from completed orders"
2. Try to review same product twice
   - **Expected:** Error message "You have already reviewed this product"

#### Update Review Test
1. Go to "Retrieve All My Reviews"
2. Click "Update" on any review
3. Change rating or text
4. Click "Update Review"
5. **Expected:** Success message, changes saved

#### Delete Review Test
1. Go to "Retrieve All My Reviews"
2. Click "Delete" on a review
3. Confirm deletion
4. **Expected:** Review and all comments deleted

### 2. Test Comment Management

#### View Comments Test
1. Login as any user
2. Go to Products page
3. Click "View Reviews" on any product
4. **Expected:** Modal shows reviews and comments

#### Create Top-Level Comment Test
1. As `janetaylor`, view a review by `johnsmith`
2. Enter comment text in the comment box
3. Click "Post Comment"
4. **Expected:** Comment appears immediately

#### Business Logic Test
1. As `johnsmith`, view your own review
2. Try to add a top-level comment
3. **Expected:** Message "You cannot add top-level comments to your own review"

#### Reply to Comment Test
1. Click "Reply" on any comment
2. Enter reply text
3. Click "Post Reply"
4. **Expected:** Reply appears indented under parent comment

#### Delete Comment Test
1. Find your own comment
2. Click "Delete"
3. Confirm deletion
4. **Expected:** Comment and all replies deleted

### 3. Test Admin Dashboard

#### Access Control Test
1. Login as regular user
2. Try to access `/admin/dashboard/salesOrderSummary`
3. **Expected:** Access denied or redirect

#### Login as Admin
1. Logout
2. Login as `admin` / `Password1!`
3. Navigate to dashboard
4. **Expected:** Dashboard loads successfully

#### Filter Test
1. Set date range (e.g., last 3 months)
2. Select gender filter (Male/Female)
3. Select product category
4. Select order status
5. Click "Search"
6. **Expected:** Table shows filtered results

#### Sort Test
1. Change sort dropdown to different options
2. Click "Search"
3. **Expected:** Results sorted accordingly

#### Statistics Test
1. Apply various filters
2. **Expected:** Statistics cards update correctly:
   - Total Orders count
   - Total Revenue sum
   - Total Customers count
   - Average Order Value calculation

#### CSV Export Test
1. Apply desired filters
2. Click "Export CSV"
3. **Expected:** CSV file downloads with current filtered data

### 4. Test Data Integrity

#### Cascade Delete Test
1. Create a review with comments
2. Add replies to comments
3. Delete the review
4. Check database:
```sql
SELECT * FROM comment WHERE review_id = [deleted_review_id];
```
5. **Expected:** No comments remain (cascaded)

#### Constraint Test
1. Try to insert duplicate review in database:
```sql
INSERT INTO review (member_id, product_id, rating, review_text)
VALUES (2, 1, 5, 'Duplicate test');
```
2. **Expected:** Unique constraint violation error

## Project Structure

```
ecommerce/
├── config/
│   └── database.js              # Database connection
├── controllers/
│   ├── authController.js        # Login/Register logic
│   ├── productController.js     # Product operations
│   ├── reviewController.js      # Review CRUD operations
│   ├── commentController.js     # Comment operations
│   └── dashboardController.js   # Admin dashboard logic
├── models/
│   ├── authModel.js            # Auth database queries
│   ├── productModel.js         # Product queries
│   ├── reviewModel.js          # Review queries
│   ├── commentModel.js         # Comment queries
│   └── dashboardModel.js       # Dashboard queries
├── middleware/
│   └── auth.js                 # JWT verification
├── routes/
│   ├── auth.js                 # Auth routes
│   ├── products.js             # Product routes
│   ├── reviews.js              # Review routes
│   ├── comments.js             # Comment routes
│   └── dashboard.js            # Dashboard routes
├── public/
│   ├── auth/                   # Login/Register pages
│   ├── product/                # Product pages
│   ├── review/                 # Review pages
│   │   ├── create/
│   │   ├── retrieve/all/
│   │   ├── update/
│   │   └── delete/
│   └── admin/                  # Admin dashboard
│       └── dashboard/
│           └── salesOrderSummary/
├── CreateDbTable.sql           # Initial schema
├── SeedData.sql               # Sample data
├── ReviewAndCommentTables.sql  # Review/Comment tables
├── functions_&_stored_procedures.sql  # Review/comment procedures and SQL functions
├── app.js                      # Express app entry point
├── package.json               # Dependencies
└── .env                       # Environment variables
```

## Submission Checklist

- [x] Database schema designed with proper constraints
- [x] Review table with unique member-product constraint
- [x] Comment table with hierarchical structure
- [x] All stored procedures/functions implemented
- [x] Validation and error handling in database layer
- [x] Node.js models for all features
- [x] Controllers with business logic
- [x] Express routes with authentication middleware
- [x] Review frontend pages (Create, Retrieve, Update, Delete)
- [x] Comment frontend with nested display
- [x] Admin dashboard with filtering and CSV export
- [x] functions_&_stored_procedures.sql file created
- [x] README with setup instructions
- [ ] Database backup (.sql file)
- [ ] Code zip without node_modules
- [ ] Individual report with screenshots
- [ ] GitHub commits with clear messages

## Common Issues and Solutions

### Issue 1: Database Connection Failed
**Solution:** Check `.env` file credentials and ensure PostgreSQL is running

### Issue 2: JWT Token Invalid
**Solution:** Clear localStorage and login again

### Issue 3: Cannot Create Review
**Solution:** Ensure you have a COMPLETED order for that product

### Issue 4: Dashboard Not Loading
**Solution:** Ensure logged in as admin (role = 1)

### Issue 5: Functions Not Found
**Solution:** Run the functions_&_stored_procedures.sql file

## Future Enhancements

- Image upload for products
- Review helpful voting system
- Product ratings aggregation
- Email notifications for new comments
- Advanced analytics charts in dashboard
- Review moderation for admins

## License

This project is created for educational purposes as part of the ST0525 Database Systems module.

## Contact

For questions or issues, please contact your module tutor.
