// Basic instructions are provided to guide students.
// Students are required to implement any additional code deem necessary
// for their app to work.
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect non-admins away
  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  // Set default date range: last 6 months to today
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("startDate").value = formatDate(sixMonthsAgo);

  // Load product categories
  loadProductCategories();
});

async function loadProductCategories() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/dashboard/categories", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();

    if (data.success && data.categories) {
      const select = document.getElementById("productCategory");
      data.categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
      });
    }
  } catch (err) {
    console.error("Error loading categories:", err);
  }
}

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

async function loadSummary() {
  const token = localStorage.getItem("token");
  const msgEl = document.getElementById("message");

  // Read filter values
  const filters = {
    startDate: document.getElementById("startDate").value,
    endDate: document.getElementById("endDate").value,
    gender: document.getElementById("genderFilter").value,
    productCategory: document.getElementById("productCategory").value,
    orderStatus: document.getElementById("statusFilter").value,
    sortBy: document.getElementById("sortBy").value
  };

  // Build query string
  const queryParams = new URLSearchParams();
  if (filters.startDate) queryParams.append("startDate", filters.startDate);
  if (filters.endDate) queryParams.append("endDate", filters.endDate);
  if (filters.gender) queryParams.append("gender", filters.gender);
  if (filters.productCategory) queryParams.append("productCategory", filters.productCategory);
  if (filters.orderStatus) queryParams.append("orderStatus", filters.orderStatus);
  if (filters.sortBy) queryParams.append("sortBy", filters.sortBy);

  try {
    showMessage(msgEl, "Loading data...", "info");

    // Fetch summary data
    const summaryRes = await fetch(`/api/dashboard/sales-order-summary?${queryParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const summaryData = await summaryRes.json();

    if (!summaryData.success) {
      showMessage(msgEl, summaryData.message || "Failed to load data.", "error");
      clearTable();
      return;
    }

    // Fetch statistics
    const statsRes = await fetch(`/api/dashboard/stats?${queryParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const statsData = await statsRes.json();

    // Render results
    if (summaryData.data && summaryData.data.length > 0) {
      renderTable(summaryData.data);
      if (statsData.success && statsData.stats) {
        updateStatCards(statsData.stats);
      } else {
        updateStatCards(null);
      }
      showMessage(msgEl, `Loaded ${summaryData.data.length} records successfully.`, "success");
    } else {
      clearTable();
      showMessage(msgEl, "No data found for the selected filters.", "info");
    }

  } catch (err) {
    console.error("Error loading summary:", err);
    showMessage(msgEl, "Cannot connect to server. Please try again.", "error");
    clearTable();
  }
}

function renderTable(rows) {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");

  countEl.textContent = `${rows.length} record${rows.length !== 1 ? "s" : ""} found`;

  tbody.innerHTML = rows.map((row, index) => `
    <tr>
      <td>${row.orderId}</td>
      <td>${new Date(row.orderDate).toLocaleDateString()}</td>
      <td>${row.customerName}</td>
      <td>${row.gender === 'M' ? 'Male' : row.gender === 'F' ? 'Female' : row.gender}</td>
      <td>${row.productName}</td>
      <td>${row.category}</td>
      <td>${row.quantity}</td>
      <td>$${parseFloat(row.unitPrice).toFixed(2)}</td>
      <td>$${parseFloat(row.totalAmount).toFixed(2)}</td>
      <td><span class="status-badge status-${row.status.toLowerCase()}">${row.status}</span></td>
    </tr>
  `).join("");
}

function updateStatCards(stats) {
  if (!stats) {
    // Reset to default if no stats
    ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"]
      .forEach((id) => {
        document.getElementById(id).textContent = "–";
      });
    return;
  }

  document.getElementById("statTotalOrders").textContent = stats.totalOrders || 0;
  document.getElementById("statTotalRevenue").textContent = `$${parseFloat(stats.totalRevenue || 0).toFixed(2)}`;
  document.getElementById("statTotalCustomers").textContent = stats.totalCustomers || 0;
  document.getElementById("statAvgOrder").textContent = `$${parseFloat(stats.avgOrderValue || 0).toFixed(2)}`;
}

function clearTable() {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");
  countEl.textContent = "No data loaded";
  tbody.innerHTML = `
    <tr>
      <td colspan="10" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>Use the filters above and click <strong>Search</strong> to load data.</p>
        </div>
      </td>
    </tr>`;

  // Reset stat cards
  ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"]
    .forEach((id) => {
      document.getElementById(id).textContent = "–";
    });
}

function resetFilters() {
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("productCategory").value = "";
  document.getElementById("sortBy").value = "order_date_desc";
  document.getElementById("genderFilter").value = "";
  document.getElementById("statusFilter").value = "";

  clearTable();
  document.getElementById("message").className = "message hidden";
}

async function exportCSV() {
  const token = localStorage.getItem("token");
  const msgEl = document.getElementById("message");

  // Read filter values (same as loadSummary)
  const filters = {
    startDate: document.getElementById("startDate").value,
    endDate: document.getElementById("endDate").value,
    gender: document.getElementById("genderFilter").value,
    productCategory: document.getElementById("productCategory").value,
    orderStatus: document.getElementById("statusFilter").value,
    sortBy: document.getElementById("sortBy").value
  };

  // Build query string
  const queryParams = new URLSearchParams();
  if (filters.startDate) queryParams.append("startDate", filters.startDate);
  if (filters.endDate) queryParams.append("endDate", filters.endDate);
  if (filters.gender) queryParams.append("gender", filters.gender);
  if (filters.productCategory) queryParams.append("productCategory", filters.productCategory);
  if (filters.orderStatus) queryParams.append("orderStatus", filters.orderStatus);
  if (filters.sortBy) queryParams.append("sortBy", filters.sortBy);

  try {
    showMessage(msgEl, "Preparing CSV export...", "info");

    const res = await fetch(`/api/dashboard/export-csv?${queryParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) {
      showMessage(msgEl, "Failed to export CSV.", "error");
      return;
    }

    // Get the CSV content as text
    const csvContent = await res.text();

    // Create a download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sales_order_summary_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showMessage(msgEl, "CSV exported successfully!", "success");

  } catch (err) {
    console.error("Error exporting CSV:", err);
    showMessage(msgEl, "Cannot export CSV. Please try again.", "error");
  }
}

function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}
