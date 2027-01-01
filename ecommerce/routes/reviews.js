const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController")
const { verifyToken } = require("../middleware/auth");  
router.get ("retrieve/all", verifyToken, )
router.get ("create/eligible", verifyToken, reviewController.getEligible)
router.post("create", verifyToken, reviewController.canReview ,reviewController.createReview)
router.post("/update", verifyToken,reviewController.canEdit, reviewController.updateReview)
router.post("/delete", verifyToken,reviewController.canEdit, reviewController.deleteReview)
module.exports=router