document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    // Get product info from localStorage (set from product listing page)
    const productId = localStorage.getItem("selectedProductId");
    const productName = localStorage.getItem("selectedProductName");

    if (productId && productName) {
        document.getElementById("productId").value = productId;
        document.getElementById("productName").textContent = productName;
    } else {
        showMessage("No product selected. Redirecting...", "error");
        setTimeout(() => {
            window.location.href = "/product/retrieve";
        }, 2000);
    }

    // Set up star rating
    setupStarRating();

    // Handle form submission
    document.getElementById("createReviewForm").addEventListener("submit", createReview);

    // Character counter
    const reviewTextArea = document.getElementById("reviewText");
    const charCount = document.getElementById("charCount");
    reviewTextArea.addEventListener("input", () => {
        charCount.textContent = reviewTextArea.value.length;
    });
});

function setupStarRating() {
    const stars = document.querySelectorAll(".star");
    const ratingInput = document.getElementById("rating");

    stars.forEach((star) => {
        star.addEventListener("click", () => {
            const rating = parseInt(star.dataset.value);
            ratingInput.value = rating;
            updateStarDisplay(rating);
        });

        star.addEventListener("mouseenter", () => {
            const rating = parseInt(star.dataset.value);
            updateStarDisplay(rating);
        });
    });

    document.querySelector(".star-rating").addEventListener("mouseleave", () => {
        const currentRating = parseInt(ratingInput.value) || 0;
        updateStarDisplay(currentRating);
    });
}

function updateStarDisplay(rating) {
    const stars = document.querySelectorAll(".star");
    const ratingText = document.getElementById("ratingText");
    
    stars.forEach((star) => {
        const starValue = parseInt(star.dataset.value);
        if (starValue <= rating) {
            star.classList.add("selected");
        } else {
            star.classList.remove("selected");
        }
    });

    // Update rating text
    const ratingLabels = {
        0: "No rating selected",
        1: "⭐ Poor",
        2: "⭐⭐ Fair",
        3: "⭐⭐⭐ Good",
        4: "⭐⭐⭐⭐ Very Good",
        5: "⭐⭐⭐⭐⭐ Excellent"
    };
    ratingText.textContent = ratingLabels[rating] || "No rating selected";
}

async function createReview(e) {
    e.preventDefault();

    const productId = document.getElementById("productId").value;
    const rating = document.getElementById("rating").value;
    const reviewText = document.getElementById("reviewText").value.trim();
    const submitBtn = e.target.querySelector("button[type='submit']");

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating...";

    const token = localStorage.getItem("token");

    try {
        const res = await fetch("/api/review/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                productId: parseInt(productId),
                rating: parseInt(rating),
                reviewText: reviewText || null,
            }),
        });

        const data = await res.json();

        if (data.success) {
            showMessage("Review created successfully!", "success");
            setTimeout(() => {
                window.location.href = "/review/retrieve/all";
            }, 1500);
        } else {
            showMessage(data.message || "Failed to create review.", "error");
            submitBtn.disabled = false;
            submitBtn.textContent = "Create Review";
        }
    } catch (err) {
        console.error("Error creating review:", err);
        showMessage("Cannot connect to server. Please try again.", "error");
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Review";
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
