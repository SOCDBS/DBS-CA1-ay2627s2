let allProducts = [];

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;
  setupCommentActions();

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }
  loadProducts();
});

function setupCommentActions() {
  const modalContent = document.getElementById("modalContent");
  if (!modalContent) return;

  modalContent.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-comment-action]");
    if (!button) return;

    const action = button.dataset.commentAction;
    if (action === "post") {
      createComment(Number(button.dataset.reviewId));
    } else if (action === "reply") {
      createComment(Number(button.dataset.reviewId), Number(button.dataset.parentCommentId));
    } else if (action === "toggle-reply" || action === "cancel-reply") {
      toggleReplyForm(Number(button.dataset.commentId));
    } else if (action === "delete") {
      deleteComment(Number(button.dataset.commentId), Number(button.dataset.reviewId));
    }
  });
}

async function createComment(reviewId, parentCommentId = null) {
  const token = localStorage.getItem("token");
  const textareaId = parentCommentId ? `commentReply-${parentCommentId}` : `commentText-${reviewId}`;
  const commentText = document.getElementById(textareaId)?.value.trim() || null;

  try {
    const res = await fetch("/api/comment/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        reviewId: parseInt(reviewId),
        commentText,
        parentCommentId: parentCommentId ? parseInt(parentCommentId) : null,
      }),
    });

    const data = await res.json();

    if (res.ok && data.success) {
      alert("Comment created successfully!");
      // Clear the textarea
      document.getElementById(textareaId).value = "";
      // Wait for the refreshed list so the new comment is visible immediately.
      await loadCommentsForReview(reviewId);
    } else {
      alert(data.message || `Failed to create comment (HTTP ${res.status}).`);
    }
  } catch (err) {
    console.error("Error creating comment:", err);
    alert("Cannot connect to server. Please try again.");
  }
}

async function deleteComment(commentId, reviewId) {
  if (!confirm("Are you sure you want to delete this comment? All replies will also be deleted.")) {
    return;
  }

  const token = localStorage.getItem("token");

  try {
    const res = await fetch(`/api/comment/delete/${commentId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.success) {
      alert(data.message);
      await loadCommentsForReview(reviewId);
    } else {
      alert(data.message || "Failed to delete comment.");
    }
  } catch (err) {
    console.error("Error deleting comment:", err);
    alert("Cannot connect to server. Please try again.");
  }
}

async function loadCommentsForReview(reviewId) {
  const token = localStorage.getItem("token");
  const currentUserId = parseInt(localStorage.getItem("memberId"));

  try {
    const res = await fetch(`/api/comment/retrieve/${reviewId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (res.ok && data.success && Array.isArray(data.comments)) {
      const commentsContainer = document.getElementById(`comments-${reviewId}`);
      if (commentsContainer) {
        commentsContainer.innerHTML = renderComments(data.comments, reviewId, currentUserId) ||
          '<p class="no-comments">No comments yet.</p>';
      }
    } else {
      const commentsContainer = document.getElementById(`comments-${reviewId}`);
      if (commentsContainer) {
        commentsContainer.innerHTML = `<p class="error">${data.message || "Could not load comments."}</p>`;
      }
    }
  } catch (err) {
    console.error("Error loading comments:", err);
    const commentsContainer = document.getElementById(`comments-${reviewId}`);
    if (commentsContainer) commentsContainer.innerHTML = '<p class="error">Could not load comments.</p>';
  }
}

function renderComments(comments, reviewId, currentUserId, parentId = null, depth = 0) {
  const normalizedComments = comments.map((comment) => ({
    ...comment,
    commentId: Number(comment.commentId ?? comment.comment_id ?? comment.id),
    memberId: Number(comment.memberId ?? comment.member_id),
    memberUsername: comment.memberUsername ?? comment.member_username ?? "Member",
    parentCommentId: comment.parentCommentId == null && comment.parent_comment_id == null
      ? null
      : Number(comment.parentCommentId ?? comment.parent_comment_id),
    commentText: comment.commentText ?? comment.comment_text ?? "",
    createdAt: comment.createdAt ?? comment.created_at,
  }));
  const commentsById = new Map(normalizedComments.map((comment) => [comment.commentId, comment]));

  const getDepth = (comment) => {
    let current = comment;
    let currentDepth = 0;
    const visited = new Set([comment.commentId]);
    while (current.parentCommentId !== null && commentsById.has(current.parentCommentId)) {
      if (visited.has(current.parentCommentId)) break;
      visited.add(current.parentCommentId);
      currentDepth += 1;
      current = commentsById.get(current.parentCommentId);
    }
    return currentDepth;
  };

  return normalizedComments.map((comment) => {
      const isOwner = comment.memberId === Number(currentUserId);
      const indent = getDepth(comment) * 20;
      return `
        <div class="comment" style="margin-left: ${indent}px;" data-comment-id="${comment.commentId}">
          <div class="comment-header">
            <strong>${comment.memberUsername}</strong>
            <span class="comment-date">${formatDate(comment.createdAt)}</span>
          </div>
          <div class="comment-body">
            ${comment.commentText}
          </div>
          <div class="comment-actions">
            <button type="button" class="btn-reply" data-comment-action="toggle-reply" data-comment-id="${comment.commentId}">Reply</button>
            ${isOwner ? `<button type="button" class="btn-delete-comment" data-comment-action="delete" data-comment-id="${comment.commentId}" data-review-id="${reviewId}">Delete</button>` : ""}
          </div>
          <div class="reply-form" id="replyForm-${comment.commentId}" style="display: none;">
            <textarea id="commentReply-${comment.commentId}" placeholder="Write your reply..." rows="2"></textarea>
            <button type="button" data-comment-action="reply" data-review-id="${reviewId}" data-parent-comment-id="${comment.commentId}">Post Reply</button>
            <button type="button" data-comment-action="cancel-reply" data-comment-id="${comment.commentId}">Cancel</button>
          </div>
        </div>`;
    })
    .join("");
}

function toggleReplyForm(commentId) {
  const form = document.getElementById(`replyForm-${commentId}`);
  if (form) {
    form.style.display = form.style.display === "none" ? "block" : "none";
  }
}

async function viewProductDetails(productId) {
  const token = localStorage.getItem("token");
  const currentUserId = parseInt(localStorage.getItem("memberId"));

  try {
    const res = await fetch(`/api/product/retrieve/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (data.success) {
      displayProductDetails(data.product, data.reviews, currentUserId);
    } else {
      showError(data.message);
    }
  } catch (err) {
    console.error("Error loading product details:", err);
    showError("Failed to load product details. Please try again.");
  }
}

function displayProductDetails(product, reviews, currentUserId) {
  const modal = document.getElementById("productModal");
  const content = document.getElementById("modalContent");

  content.innerHTML = `
    <div class="product-details">
      <h2>${product.name}</h2>
      <p class="product-price">S$${parseFloat(product.unitPrice).toFixed(2)}</p>
      <p>${product.description || "No description available."}</p>
      <p><strong>Type:</strong> ${product.productType || "N/A"}</p>
      <p><strong>Country:</strong> ${product.country || "N/A"}</p>
      <p><strong>Stock:</strong> ${product.stockQuantity} units</p>
    </div>
    <div class="reviews-section">
      <h3>Reviews For This Product</h3>
      ${reviews.length > 0 ? renderReviews(reviews, currentUserId) : "<p>No reviews yet for this product.</p>"}
    </div>`;

  modal.style.display = "block";

  // Load comments for each review
  reviews.forEach((review) => {
    loadCommentsForReview(review.reviewId);
  });
}

function renderReviews(reviews, currentUserId) {
  return reviews
    .map((review) => {
      const stars = renderStars(review.rating);
      const isReviewOwner = review.memberId === currentUserId;

      return `
        <div class="review-item" data-review-id="${review.reviewId}">
          <div class="review-header">
            <strong>Member Username: ${review.memberUsername}</strong>
          </div>
          <div class="review-rating">Rating: ${stars}</div>
          <div class="review-text">Review Text: ${review.reviewText || "<em>No text provided</em>"}</div>
          <div class="review-date">Last Updated: ${formatDate(review.updatedAt)}</div>
          
          <div class="comments-section">
            <h4>Comments</h4>
            <div class="comments-container" id="comments-${review.reviewId}">
              <p class="loading">Loading comments...</p>
            </div>
            ${!isReviewOwner ? `
            <div class="add-comment">
              <textarea id="commentText-${review.reviewId}" placeholder="Add a comment..." rows="3"></textarea>
              <button type="button" data-comment-action="post" data-review-id="${review.reviewId}">Post Comment</button>
            </div>` : "<p><em>You cannot add top-level comments to your own review, but you can reply to others' comments.</em></p>"}
          </div>
        </div>`;
    })
    .join("");
}

function renderStars(rating) {
  let stars = "";
  for (let i = 1; i <= 5; i++) {
    stars += i <= rating ? "⭐" : "☆";
  }
  return stars;
}

function closeModal() {
  const modal = document.getElementById("productModal");
  modal.style.display = "none";
}

// Close modal when clicking outside
window.onclick = function (event) {
  const modal = document.getElementById("productModal");
  if (event.target === modal) {
    closeModal();
  }
};

async function loadProducts() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/product/retrieve/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.products;
      renderProducts(allProducts);
    } else {
      showError(data.message);
    }
  } catch (err) {
    showError("Failed to load products. Please try again.");
  }
}

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent = `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map((p) => {
    const stockClass = p.stockQuantity === 0 ? "out" : p.stockQuantity < 20 ? "low" : "";
    const stockLabel = p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} in stock`;
    return `
      <div class="product-card">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🍶</div>
          <span class="product-type-badge">${p.productType || "Bottle"}</span>
        </div>
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          <div class="product-description">${p.description || "No description available."}</div>
          <div class="product-country">🌏 Made in ${p.country || "N/A"}</div>
          <div class="product-meta">
            <span class="product-price">S$${parseFloat(p.unitPrice).toFixed(2)}</span>
            <span class="product-stock ${stockClass}">${stockLabel}</span>
          </div>
          <div class="product-buttons">
            <button class="btn-review" onclick="goToReview(${p.id}, '${encodeURIComponent(p.name)}')">
              ✍️ Write a Review
            </button>
            <button class="btn-view" onclick="viewProductDetails(${p.id})">
              👁️ View Reviews
            </button>
          </div>
        </div>
      </div>`;
  }).join("");
}

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = allProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search) ||
      (p.description && p.description.toLowerCase().includes(search));
    const matchCategory = !category || p.productType === category;
    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") filtered.sort((a, b) => a.unitPrice - b.unitPrice);
  else if (sort === "price-desc") filtered.sort((a, b) => b.unitPrice - a.unitPrice);
  else if (sort === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(filtered);
}

function goToReview(productId, productName) {
  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem("selectedProductName", decodeURIComponent(productName));
  window.location.href = "/review/create";
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

function showError(msg) {
  const el = document.getElementById("message");
  el.textContent = msg;
  el.className = "message error";
}
