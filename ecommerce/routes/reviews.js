const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

// All review routes require authentication
router.use(verifyToken);

// Create a new review
router.post("/create", reviewController.createReview);

// Update an existing review
router.put("/update/:id", reviewController.updateReview);

// Delete a review
router.delete("/delete/:id", reviewController.deleteReview);

// Get all reviews for authenticated member
router.get("/retrieve/all", reviewController.getMyReviews);

// Get a specific review by ID
router.get("/retrieve/:id", reviewController.getReviewById);

// Get all reviews for a specific product
router.get("/product/:productId", reviewController.getReviewsByProduct);

module.exports = router;
