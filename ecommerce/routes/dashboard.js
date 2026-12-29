const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// All dashboard routes require authentication and admin role
router.use(verifyToken);
router.use(verifyAdmin);

// Get sales order summary with filtering and sorting
router.get("/sales-order-summary", dashboardController.getSalesOrderSummary);

// Get aggregated statistics
router.get("/stats", dashboardController.getDashboardStats);

// Get product categories
router.get("/categories", dashboardController.getProductCategories);

// Get top-selling products
router.get("/top-products", dashboardController.getTopProducts);

// Get sales by gender
router.get("/sales-by-gender", dashboardController.getSalesByGender);

// Export sales data to CSV
router.get("/export-csv", dashboardController.exportSalesCSV);

// Get sales trends over time
router.get("/trends", dashboardController.getSalesTrends);

// Get order status distribution
router.get("/status-distribution", dashboardController.getOrderStatusDistribution);

module.exports = router;
