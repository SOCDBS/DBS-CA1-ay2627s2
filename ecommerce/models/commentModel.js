const { query } = require("../config/database");

/**
 * Create a new comment (top-level or reply)
 * @param {number} reviewId - ID of the review
 * @param {number} memberId - ID of the member creating the comment
 * @param {string} commentText - Comment text content
 * @param {number|null} parentCommentId - ID of parent comment (null for top-level)
 * @returns {Object} Result with success status, message, and comment_id
 */
const createComment = async (reviewId, memberId, commentText, parentCommentId = null) => {
  const result = await query(
    "CALL create_comment($1, $2, $3, $4, NULL, NULL, NULL)",
    [reviewId, memberId, commentText, parentCommentId]
  );
  return result.rows[0];
};

/**
 * Get all comments for a review in hierarchical structure
 * @param {number} reviewId - ID of the review
 * @returns {Array} Array of comments with hierarchy information
 */
const getCommentsByReview = async (reviewId) => {
  const result = await query(
    `SELECT comment_id AS "commentId", member_id AS "memberId",
            member_username AS "memberUsername",
            parent_comment_id AS "parentCommentId",
            comment_text AS "commentText", created_at AS "createdAt", depth
     FROM get_comments($1)`,
    [reviewId]
  );
  return result.rows;
};

/**
 * Get comments in flat structure (alternative)
 * @param {number} reviewId - ID of the review
 * @returns {Array} Array of comments without hierarchy
 */
const getCommentsByReviewFlat = async (reviewId) => {
  const result = await query(
    `SELECT comment_id AS "commentId", member_id AS "memberId",
            member_username AS "memberUsername",
            parent_comment_id AS "parentCommentId",
            comment_text AS "commentText", created_at AS "createdAt"
     FROM get_comments_flat($1)`,
    [reviewId]
  );
  return result.rows;
};

/**
 * Delete a comment and all its replies
 * @param {number} commentId - ID of the comment to delete
 * @param {number} memberId - ID of the member (must be owner)
 * @returns {Object} Result with success status and message
 */
const deleteComment = async (commentId, memberId) => {
  const result = await query(
    "CALL delete_comment($1, $2, NULL, NULL)",
    [commentId, memberId]
  );
  return result.rows[0];
};

/**
 * Get a single comment by ID with details
 * @param {number} commentId - ID of the comment
 * @returns {Object} Comment object or null if not found
 */
const getCommentById = async (commentId) => {
  const result = await query(
    `SELECT c.id, c.review_id, c.member_id, c.parent_comment_id, 
            c.comment_text, c.created_at,
            m.username AS member_username
     FROM public.comment c
     JOIN public.member m ON c.member_id = m.id
     WHERE c.id = $1`,
    [commentId]
  );
  return result.rows[0] || null;
};

/**
 * Get comment count for a review
 * @param {number} reviewId - ID of the review
 * @returns {number} Number of comments
 */
const getCommentCount = async (reviewId) => {
  const result = await query(
    "SELECT get_comment_count_by_review($1) AS count",
    [reviewId]
  );
  return result.rows[0]?.count || 0;
};

/**
 * Build hierarchical comment tree from flat array
 * @param {Array} comments - Flat array of comments
 * @returns {Array} Hierarchical comment tree
 */
const buildCommentTree = (comments) => {
  const commentMap = new Map();
  const roots = [];

  // First pass: create map of all comments
  comments.forEach(comment => {
    commentMap.set(comment.commentId, {
      ...comment,
      replies: []
    });
  });

  // Second pass: build tree structure
  comments.forEach(comment => {
    const commentNode = commentMap.get(comment.commentId);
    if (comment.parentCommentId === null) {
      roots.push(commentNode);
    } else {
      const parent = commentMap.get(comment.parentCommentId);
      if (parent) {
        parent.replies.push(commentNode);
      }
    }
  });

  return roots;
};

/**
 * Get comments for multiple reviews at once
 * @param {Array<number>} reviewIds - Array of review IDs
 * @returns {Object} Map of reviewId -> comments array
 */
const getCommentsByMultipleReviews = async (reviewIds) => {
  if (!reviewIds || reviewIds.length === 0) {
    return {};
  }

  const result = await query(
    `SELECT c.id AS comment_id, c.review_id, c.member_id, c.parent_comment_id,
            c.comment_text, c.created_at,
            m.username AS member_username
     FROM public.comment c
     JOIN public.member m ON c.member_id = m.id
     WHERE c.review_id = ANY($1::int[])
     ORDER BY c.review_id, c.created_at ASC`,
    [reviewIds]
  );

  // Group comments by review_id
  const commentsByReview = {};
  result.rows.forEach(comment => {
    if (!commentsByReview[comment.reviewId]) {
      commentsByReview[comment.reviewId] = [];
    }
    commentsByReview[comment.reviewId].push(comment);
  });

  return commentsByReview;
};

module.exports = {
  createComment,
  getCommentsByReview,
  getCommentsByReviewFlat,
  deleteComment,
  getCommentById,
  getCommentCount,
  buildCommentTree,
  getCommentsByMultipleReviews
};
