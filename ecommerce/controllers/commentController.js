const commentModel = require("../models/commentModel");

// Keep SQL parameter types valid while leaving comment business validation to
// create_comment/delete_comment in PostgreSQL.
const dbInteger = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : -1;
};

/**
 * Create a new comment (top-level or reply)
 * POST /api/comment/create
 * Body: { reviewId, commentText, parentCommentId (optional) }
 */
const createComment = async (req, res) => {
  try {
    const { reviewId, commentText, parentCommentId } = req.body;
    const memberId = dbInteger(req.user.id);

    // Call stored procedure
    const result = await commentModel.createComment(
      dbInteger(reviewId),
      memberId,
      typeof commentText === "string" ? commentText : null,
      dbInteger(parentCommentId)
    );

    if (result.success) {
      return res.status(201).json(result);
    } else {
      return res.status(400).json(result);
    }
  } catch (err) {
    console.error("Error creating comment:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while creating comment." 
    });
  }
};

/**
 * Get all comments for a review
 * GET /api/comment/retrieve/:reviewId
 */
const getCommentsByReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({ success: false, message: "A valid review ID is required." });
    }
    
    // Get comments in hierarchical structure
    const comments = await commentModel.getCommentsByReview(reviewId);
    
    res.json({ 
      success: true, 
      comments 
    });
  } catch (err) {
    console.error("Error retrieving comments:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving comments." 
    });
  }
};

/**
 * Get comments in flat structure (alternative endpoint)
 * GET /api/comment/retrieve-flat/:reviewId
 */
const getCommentsByReviewFlat = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({ success: false, message: "A valid review ID is required." });
    }
    
    const comments = await commentModel.getCommentsByReviewFlat(reviewId);
    
    res.json({ 
      success: true, 
      comments 
    });
  } catch (err) {
    console.error("Error retrieving comments:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving comments." 
    });
  }
};

/**
 * Get comments with tree structure built on server
 * GET /api/comment/retrieve-tree/:reviewId
 */
const getCommentTree = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);
    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({ success: false, message: "A valid review ID is required." });
    }
    
    const comments = await commentModel.getCommentsByReviewFlat(reviewId);
    const commentTree = commentModel.buildCommentTree(comments);
    
    res.json({ 
      success: true, 
      comments: commentTree 
    });
  } catch (err) {
    console.error("Error retrieving comment tree:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving comment tree." 
    });
  }
};

/**
 * Delete a comment
 * DELETE /api/comment/delete/:id
 */
const deleteComment = async (req, res) => {
  try {
    const commentId = dbInteger(req.params.id);
    const memberId = dbInteger(req.user.id);

    // Call stored procedure
    const result = await commentModel.deleteComment(commentId, memberId);

    if (result.success) {
      return res.json(result);
    } else {
      return res.status(400).json(result);
    }
  } catch (err) {
    console.error("Error deleting comment:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while deleting comment." 
    });
  }
};

/**
 * Get a specific comment by ID
 * GET /api/comment/:id
 */
const getCommentById = async (req, res) => {
  try {
    const commentId = parseInt(req.params.id);
    const comment = await commentModel.getCommentById(commentId);

    if (!comment) {
      return res.status(404).json({ 
        success: false, 
        message: "Comment not found." 
      });
    }

    res.json({ 
      success: true, 
      comment 
    });
  } catch (err) {
    console.error("Error retrieving comment:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while retrieving comment." 
    });
  }
};

/**
 * Get comment count for a review
 * GET /api/comment/count/:reviewId
 */
const getCommentCount = async (req, res) => {
  try {
    const reviewId = parseInt(req.params.reviewId);
    const count = await commentModel.getCommentCount(reviewId);
    
    res.json({ 
      success: true, 
      count 
    });
  } catch (err) {
    console.error("Error getting comment count:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error while getting comment count." 
    });
  }
};

module.exports = {
  createComment,
  getCommentsByReview,
  getCommentsByReviewFlat,
  getCommentTree,
  deleteComment,
  getCommentById,
  getCommentCount
};
