const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController")
const { verifyToken } = require("../middleware/auth");  
router.get ("retrieve/all", verifyToken, )
router.get ("create/eligible", verifyToken, reviewController.getEligible)
router.post("create", verifyToken, reviewController.createReview)

module.exports=router