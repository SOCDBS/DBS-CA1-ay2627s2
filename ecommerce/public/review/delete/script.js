document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    const reviewId = localStorage.getItem("deleteReviewId");
    if (reviewId) {
        document.getElementById("reviewId").value = reviewId;
        loadReviewData(reviewId);
    } else {
        showMessage("No review selected. Redirecting...", "error");
        setTimeout(() => {
            window.location.href = "/review/retrieve/all";
        }, 2000);
    }

    // Handle form submission
    document.getElementById("deleteReviewForm").addEventListener("submit", deleteReview);
});

async function loadReviewData(reviewId) {
    const token = localStorage.getItem("token");

    try {
        const res = await fetch(`/api/review/retrieve/${reviewId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        if (data.success && data.review) {
            const review = data.review;
            document.getElementById("reviewInfo").innerHTML = `
                <div class="review-details">
                    <p><strong>Product:</strong> ${review.productName}</p>
                    <p><strong>Rating:</strong> ${renderStars(review.rating)}</p>
                    <p><strong>Review Text:</strong> ${review.reviewText || "<em>No text provided</em>"}</p>
                    <p><strong>Last Updated:</strong> ${new Date(review.updatedAt).toLocaleString()}</p>
                </div>
                <div class="warning-box">
                    <strong>⚠️ Warning:</strong> This action cannot be undone. All comments associated with this review will also be deleted.
                </div>`;
        } else {
            showMessage(data.message || "Review not found.", "error");
            setTimeout(() => {
                window.location.href = "/review/retrieve/all";
            }, 2000);
        }
    } catch (err) {
        console.error("Error loading review:", err);
        showMessage("Cannot connect to server. Please try again.", "error");
    }
}

function renderStars(rating) {
    let stars = "";
    for (let i = 1; i <= 5; i++) {
        stars += i <= rating ? "⭐" : "☆";
    }
    return stars;
}

async function deleteReview(e) {
    e.preventDefault();

    const reviewId = document.getElementById("reviewId").value;
    const submitBtn = e.target.querySelector("button[type='submit']");

    if (!confirm("Are you sure you want to delete this review? This action cannot be undone.")) {
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Deleting...";

    const token = localStorage.getItem("token");

    try {
        const res = await fetch(`/api/review/delete/${reviewId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();

        if (data.success) {
            showMessage("Review deleted successfully!", "success");
            setTimeout(() => {
                localStorage.removeItem("deleteReviewId");
                window.location.href = "/review/retrieve/all";
            }, 1500);
        } else {
            showMessage(data.message || "Failed to delete review.", "error");
            submitBtn.disabled = false;
            submitBtn.textContent = "Delete Review";
        }
    } catch (err) {
        console.error("Error deleting review:", err);
        showMessage("Cannot connect to server. Please try again.", "error");
        submitBtn.disabled = false;
        submitBtn.textContent = "Delete Review";
    }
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