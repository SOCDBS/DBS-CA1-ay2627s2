const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

// All comment routes require authentication
router.use(verifyToken);

// Create a new comment
router.post("/create", commentController.createComment);

// Get all comments for a review (hierarchical)
router.get("/retrieve/:reviewId", commentController.getCommentsByReview);

// Get all comments for a review (flat)
router.get("/retrieve-flat/:reviewId", commentController.getCommentsByReviewFlat);

// Get comments as a tree structure
router.get("/retrieve-tree/:reviewId", commentController.getCommentTree);

// Delete a comment
router.delete("/delete/:id", commentController.deleteComment);

// Get a specific comment by ID
router.get("/:id", commentController.getCommentById);

// Get comment count for a review
router.get("/count/:reviewId", commentController.getCommentCount);

module.exports = router;
