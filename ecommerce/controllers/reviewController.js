const reviewModel = require("../models/reviewModel")

const getEligible = async (req, res) => {
  try {
  const {id}=req.user
  const eligible = await reviewModel.getEligible(id);
  res.status(200).json({ success: true, eligible });
} catch (err) {
  console.error(err);
  res.status(500).json({ success: false, message: "Server error." });
}
}

const createReview = async (req, res) => {
  try {
    //alright so we need to get a couple different things here fisrtly we get the data for the review itself and then we
    let data = req.body
    data.uid = req.user
    //alright so now we have both of these we need to send them to the db thats literally it lol
    const create = await reviewModel.createReview(data)
    res.status(201).json({success:true})
  } catch (err) {
    console.error(err)
    res.status(500).json({success:false, message:"server error"})
  }
}

//i think ill handle the db stuff at the end since its the most effort
const userReviews = async (req, res) => {
  try {
    //so we want the reviews only for the logged in user which makes this easier
    let data = req.user
    const reviews = await reviewModel.userReviews(data)
    res.status(200).json({success:true, reviews})
  } catch (err) {
    console.error(err)
    res.status(500).json({success:false, message:"server error"})
  }
}

const deleteReview = async (req, res) => {
  try {
    //i think we have the database check for validity since thats more what this project is about
    let data = {
      user: req.user,
      revId: req.body.reviewId
    }
    const deleteReview = await reviewModel.deleteReview(data)
    res.status(200).json({success:true, deleteReview})
  } catch (err) {
    res.status(500).json({success:false, message:"server error"})
  }
}

const canEdit = async (req, res, next) => {
  //so all we need to do here is get the list of all reviews where the user who created it is our user which is an easy peasy task
  let data = req.user
  const canEdit = await reviewModel.checkEditable(data)
  if (canEdit.includes(req.user)) {
    next()
  } else {
    res.status(403).json({success:false, message:"you do not have permission to change this review"})
  }
}

const canReview = async (req,res,next) => {
  let data = {
    pid: req.body.pid,
    uid: req.user
  }
  const canReview = await reviewModel.getEligible(data.uid)
  if (canReview.includes(data.uid)) {
    next()
  } else {
    res.status(403).json({success:false, message:"Cannot review this productd"})
  }
}

