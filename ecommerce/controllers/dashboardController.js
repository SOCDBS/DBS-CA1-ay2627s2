const dashboardModel = require("../models/dashboardModel");

/**
 * Get sales order summary with filtering and sorting
 * GET /api/dashboard/sales-order-summary
 * Query params: startDate, endDate, gender, productCategory, orderStatus, sortBy, limit, offset
 */
const getSalesOrderSummary = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      gender,
      productCategory,
      orderStatus,
      sortBy,
      limit,
      offset
    } = req.query;

    // Build filters object
    const filters = {
      startDate: startDate || null,
      endDate: endDate || null,
      gender: gender || null,
      productCategory: productCategory || null,
      orderStatus: orderStatus || null,
      sortBy: sortBy || 'order_date_desc',
      limit: limit ? parseInt(limit) : null,
      offset: offset ? parseInt(offset) : 0
    };

    const data = await dashboardModel.getSaleOrderSummary(filters);
    
    res.json({ 
      success: true, 
      data,
      count: data.length,
      filters
    });
  } catch (err) {
    console.error("Error retrieving sales order summary:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving sales order summary." 
    });
  }
};

/**
 * Get aggregated statistics for dashboard
 * GET /api/dashboard/stats
 * Query params: startDate, endDate, gender, productCategory, orderStatus
 */
const getDashboardStats = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      gender,
      productCategory,
      orderStatus
    } = req.query;

    const filters = {
      startDate: startDate || null,
      endDate: endDate || null,
      gender: gender || null,
      productCategory: productCategory || null,
      orderStatus: orderStatus || null
    };

    const stats = await dashboardModel.getSaleOrderStats(filters);
    
    res.json({ 
      success: true, 
      stats 
    });
  } catch (err) {
    console.error("Error retrieving dashboard stats:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving dashboard statistics." 
    });
  }
};

/**
 * Get product categories
 * GET /api/dashboard/categories
 */
const getProductCategories = async (req, res) => {
  try {
    const categories = await dashboardModel.getProductCategories();
    
    res.json({ 
      success: true, 
      categories 
    });
  } catch (err) {
    console.error("Error retrieving product categories:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving product categories." 
    });
  }
};

/**
 * Get top-selling products
 * GET /api/dashboard/top-products
 * Query params: startDate, endDate, limit, sortBy
 */
const getTopProducts = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      limit,
      sortBy
    } = req.query;

    const options = {
      startDate: startDate || null,
      endDate: endDate || null,
      limit: limit ? parseInt(limit) : 10,
      sortBy: sortBy || 'quantity'
    };

    const products = await dashboardModel.getTopProducts(options);
    
    res.json({ 
      success: true, 
      products 
    });
  } catch (err) {
    console.error("Error retrieving top products:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving top products." 
    });
  }
};

/**
 * Get sales by gender
 * GET /api/dashboard/sales-by-gender
 * Query params: startDate, endDate
 */
const getSalesByGender = async (req, res) => {
  try {
    const {
      startDate,
      endDate
    } = req.query;

    const options = {
      startDate: startDate || null,
      endDate: endDate || null
    };

    const data = await dashboardModel.getSalesByGender(options);
    
    res.json({ 
      success: true, 
      data 
    });
  } catch (err) {
    console.error("Error retrieving sales by gender:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving sales by gender." 
    });
  }
};

/**
 * Export sales data to CSV
 * GET /api/dashboard/export-csv
 * Query params: same as getSalesOrderSummary
 */
const exportSalesCSV = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      gender,
      productCategory,
      orderStatus,
      sortBy
    } = req.query;

    const filters = {
      startDate: startDate || null,
      endDate: endDate || null,
      gender: gender || null,
      productCategory: productCategory || null,
      orderStatus: orderStatus || null,
      sortBy: sortBy || 'order_date_desc',
      limit: null, // Export all data
      offset: 0
    };

    const data = await dashboardModel.getSaleOrderSummary(filters);
    const csv = dashboardModel.exportToCSV(data);
    
    // Set headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=sales_order_summary.csv');
    res.send(csv);
  } catch (err) {
    console.error("Error exporting CSV:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while exporting CSV." 
    });
  }
};

/**
 * Get sales trends over time
 * GET /api/dashboard/trends
 * Query params: startDate, endDate
 */
const getSalesTrends = async (req, res) => {
  try {
    const {
      startDate,
      endDate
    } = req.query;

    const options = {
      startDate: startDate || null,
      endDate: endDate || null
    };

    const trends = await dashboardModel.getSalesTrends(options);
    
    res.json({ 
      success: true, 
      trends 
    });
  } catch (err) {
    console.error("Error retrieving sales trends:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving sales trends." 
    });
  }
};

/**
 * Get order status distribution
 * GET /api/dashboard/status-distribution
 * Query params: startDate, endDate
 */
const getOrderStatusDistribution = async (req, res) => {
  try {
    const {
      startDate,
      endDate
    } = req.query;

    const options = {
      startDate: startDate || null,
      endDate: endDate || null
    };

    const distribution = await dashboardModel.getOrderStatusDistribution(options);
    
    res.json({ 
      success: true, 
      distribution 
    });
  } catch (err) {
    console.error("Error retrieving order status distribution:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving order status distribution." 
    });
  }
};

module.exports = {
  getSalesOrderSummary,
  getDashboardStats,
  getProductCategories,
  getTopProducts,
  getSalesByGender,
  exportSalesCSV,
  getSalesTrends,
  getOrderStatusDistribution
};
