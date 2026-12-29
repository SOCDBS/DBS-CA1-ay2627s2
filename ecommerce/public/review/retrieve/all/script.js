document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    loadMyReviews();
});

async function loadMyReviews() {
    const token = localStorage.getItem("token");
    const loadingEl = document.getElementById("loading");
    const reviewsContainer = document.getElementById("reviewsContainer");

    loadingEl.style.display = "block";

    try {
        const res = await fetch("/api/review/retrieve/all", {
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        loadingEl.style.display = "none";

        if (data.success) {
            if (data.reviews && data.reviews.length > 0) {
                displayReviews(data.reviews);
            } else {
                reviewsContainer.innerHTML = `
                    <div class="no-reviews">
                        <div class="no-reviews-icon">📝</div>
                        <h3>No reviews yet</h3>
                        <p>You haven't created any reviews yet.</p>
                        <a href="/product/retrieve" class="btn-primary">Browse Products</a>
                    </div>`;
            }
        } else {
            showMessage(data.message || "Failed to load reviews.", "error");
        }
    } catch (err) {
        console.error("Error loading reviews:", err);
        loadingEl.style.display = "none";
        showMessage("Cannot connect to server. Please try again.", "error");
    }
}

function displayReviews(reviews) {
    const container = document.getElementById("reviewsContainer");

    container.innerHTML = reviews.map((review) => {
        const stars = renderStars(review.rating);
        const updatedDate = new Date(review.updatedAt).toLocaleString();

        return `
            <div class="review-card" data-review-id="${review.reviewId}">
                <div class="review-header">
                    <h3>Review ID: ${review.reviewId}</h3>
                    <div class="review-actions">
                        <button class="btn-update" onclick="goToUpdate(${review.reviewId})">Update</button>
                        <button class="btn-delete" onclick="goToDelete(${review.reviewId})">Delete</button>
                    </div>
                </div>
                <div class="review-body">
                    <div class="product-info">
                        <strong>Product Name:</strong> ${review.productName}
                    </div>
                    <div class="rating-display">
                        <strong>Rating:</strong> ${stars}
                    </div>
                    <div class="review-text">
                        <strong>Review Text:</strong> ${review.reviewText || "<em>No text provided</em>"}
                    </div>
                    <div class="review-date">
                        <strong>Last Updated:</strong> ${updatedDate}
                    </div>
                </div>
            </div>`;
    }).join("");
}

function renderStars(rating) {
    let stars = "";
    for (let i = 1; i <= 5; i++) {
        stars += i <= rating ? "⭐" : "☆";
    }
    return stars;
}

function goToUpdate(reviewId) {
    localStorage.setItem("updateReviewId", reviewId);
    window.location.href = "/review/update";
}

function goToDelete(reviewId) {
    localStorage.setItem("deleteReviewId", reviewId);
    window.location.href = "/review/delete";
}

function showMessage(msg, type) {
    const el = document.getElementById("message");
    el.textContent = msg;
    el.className = `message ${type}`;
    el.style.display = "block";
}

function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}
