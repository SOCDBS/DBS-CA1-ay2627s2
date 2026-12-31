const { query } = require("../config/database");

/**
 * Get sales order summary with filtering and sorting
 * @param {Object} filters - Filter options
 * @param {Date} filters.startDate - Start date for filtering
 * @param {Date} filters.endDate - End date for filtering
 * @param {string} filters.gender - Gender filter ('M', 'F', or null)
 * @param {string} filters.productCategory - Product category filter
 * @param {string} filters.orderStatus - Order status filter ('COMPLETED', 'CANCELLED', 'PACKING')
 * @param {string} filters.sortBy - Sort field and direction
 * @param {number} filters.limit - Maximum number of results
 * @param {number} filters.offset - Offset for pagination
 * @returns {Array} Array of order summary records
 */
const getSaleOrderSummary = async (filters = {}) => {
  const {
    startDate = null,
    endDate = null,
    gender = null,
    productCategory = null,
    orderStatus = null,
    sortBy = 'order_date_desc',
    limit = null,
    offset = 0
  } = filters;

  const result = await query(
    "SELECT * FROM get_sale_order_summary($1, $2, $3, $4, $5, $6, $7, $8)",
    [startDate, endDate, gender, productCategory, orderStatus, sortBy, limit, offset]
  );

  return result.rows;
};

/**
 * Get aggregated statistics for dashboard
 * @param {Object} filters - Filter options (same as getSaleOrderSummary)
 * @returns {Object} Statistics object with totals and averages
 */
const getSaleOrderStats = async (filters = {}) => {
  const {
    startDate = null,
    endDate = null,
    gender = null,
    productCategory = null,
    orderStatus = null
  } = filters;

  const result = await query(
    "SELECT * FROM get_sale_order_summary_stats($1, $2, $3, $4, $5)",
    [startDate, endDate, gender, productCategory, orderStatus]
  );

  return result.rows[0] || {
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalItems: 0,
    avgOrderValue: 0
  };
};

/**
 * Get list of available product categories
 * @returns {Array} Array of category names
 */
const getProductCategories = async () => {
  const result = await query("SELECT * FROM get_product_categories()");
  return result.rows.map(row => row.category);
};

/**
 * Get top-selling products
 * @param {Object} options - Options for top products query
 * @param {Date} options.startDate - Start date filter
 * @param {Date} options.endDate - End date filter
 * @param {number} options.limit - Number of top products to return
 * @param {string} options.sortBy - Sort by 'quantity' or 'revenue'
 * @returns {Array} Array of top products
 */
const getTopProducts = async (options = {}) => {
  const {
    startDate = null,
    endDate = null,
    limit = 10,
    sortBy = 'quantity'
  } = options;

  const result = await query(
    "SELECT * FROM get_top_products($1, $2, $3, $4)",
    [startDate, endDate, limit, sortBy]
  );

  return result.rows;
};

/**
 * Get sales aggregated by gender
 * @param {Object} options - Options for gender analysis
 * @param {Date} options.startDate - Start date filter
 * @param {Date} options.endDate - End date filter
 * @returns {Array} Array of sales data by gender
 */
const getSalesByGender = async (options = {}) => {
  const {
    startDate = null,
    endDate = null
  } = options;

  const result = await query(
    "SELECT * FROM get_sales_by_gender($1, $2)",
    [startDate, endDate]
  );

  return result.rows;
};

/**
 * Export sales data to CSV format
 * @param {Array} data - Array of sale order records
 * @returns {string} CSV formatted string
 */
const exportToCSV = (data) => {
  if (!data || data.length === 0) {
    return 'No data to export';
  }

  // Define CSV headers
  const headers = [
    'ORDER_ID',
    'ORDER_DATE',
    'CUSTOMER_NAME',
    'GENDER',
    'PRODUCT_NAME',
    'CATEGORY',
    'QTY',
    'UNIT_PRICE',
    'TOTAL_AMOUNT',
    'STATUS'
  ];

  // Build CSV rows
  const rows = data.map(row => {
    return [
      row.orderId,
      row.orderDate ? new Date(row.orderDate).toLocaleString() : '',
      row.customerName,
      row.gender,
      row.productName,
      row.category,
      row.quantity,
      row.unitPrice,
      row.totalAmount,
      row.status
    ].map(field => {
      // Escape fields containing commas or quotes
      if (typeof field === 'string' && (field.includes(',') || field.includes('"') || field.includes('\n'))) {
        return `"${field.replace(/"/g, '""')}"`;
      }
      return field;
    }).join(',');
  });

  // Combine headers and rows
  return [headers.join(','), ...rows].join('\n');
};

/**
 * Get sales trends over time (by month)
 * @param {Object} options - Options for trend analysis
 * @param {Date} options.startDate - Start date filter
 * @param {Date} options.endDate - End date filter
 * @returns {Array} Array of monthly sales data
 */
const getSalesTrends = async (options = {}) => {
  const {
    startDate = null,
    endDate = null
  } = options;

  const result = await query(
    `SELECT 
      DATE_TRUNC('month', so.order_datetime) AS month,
      COUNT(DISTINCT so.id) AS order_count,
      SUM(soi.quantity * p.unit_price) AS total_revenue,
      COUNT(DISTINCT so.member_id) AS unique_customers
    FROM public.sale_order so
    JOIN public.sale_order_item soi ON so.id = soi.sale_order_id
    JOIN public.product p ON soi.product_id = p.id
    WHERE 
      ($1::DATE IS NULL OR so.order_datetime >= $1::TIMESTAMP)
      AND ($2::DATE IS NULL OR so.order_datetime <= ($2::TIMESTAMP + INTERVAL '1 day' - INTERVAL '1 second'))
    GROUP BY DATE_TRUNC('month', so.order_datetime)
    ORDER BY month DESC`,
    [startDate, endDate]
  );

  return result.rows;
};

/**
 * Get order status distribution
 * @param {Object} options - Options for status analysis
 * @param {Date} options.startDate - Start date filter
 * @param {Date} options.endDate - End date filter
 * @returns {Array} Array of status counts
 */
const getOrderStatusDistribution = async (options = {}) => {
  const {
    startDate = null,
    endDate = null
  } = options;

  const result = await query(
    `SELECT 
      so.status,
      COUNT(*) AS order_count,
      SUM(soi.quantity * p.unit_price) AS total_revenue
    FROM public.sale_order so
    JOIN public.sale_order_item soi ON so.id = soi.sale_order_id
    JOIN public.product p ON soi.product_id = p.id
    WHERE 
      ($1::DATE IS NULL OR so.order_datetime >= $1::TIMESTAMP)
      AND ($2::DATE IS NULL OR so.order_datetime <= ($2::TIMESTAMP + INTERVAL '1 day' - INTERVAL '1 second'))
    GROUP BY so.status
    ORDER BY order_count DESC`,
    [startDate, endDate]
  );

  return result.rows;
};

module.exports = {
  getSaleOrderSummary,
  getSaleOrderStats,
  getProductCategories,
  getTopProducts,
  getSalesByGender,
  exportToCSV,
  getSalesTrends,
  getOrderStatusDistribution
};
