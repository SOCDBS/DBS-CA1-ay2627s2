const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController")
const { verifyToken } = require("../middleware/auth");  

router.get("/retrieve/all", verifyToken, reviewController.userReviews);
router.get("/create/eligible", verifyToken, reviewController.getEligible);
router.post("/create", verifyToken, reviewController.createReview);
router.post("/update", verifyToken, reviewController.updateReview);
router.post("/delete", verifyToken, reviewController.deleteReview);

module.exports = router;