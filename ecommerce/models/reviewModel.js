const { query } = require("../config/database");

const getEligible = async (id) =>{
  const result = await query("select * from get_eligible($1)", [id])
  return result.rows
}

const createReview = async (data) => {
  const res = await query("CALL create_review ($1,$2,$3,$4)", [data.pid, data.rating, data.text, data.uid])
  console.log(res)
  return res
}

const userReviews = async (data) => {
  const res = await query("select * from get_reviews", [data])
  return res.rows
}

const deleteReview = async (data) => {
  const res = await query("CALL delete_review ($1,$2)", [data.user, data.reviewId])
  return res.rows
}

const updateReview = async (data) => {
  const res = await query("CALL update_review ($1, $2, $3)", [data.revId, data.rating, data.text, data.user])
  return res.rows
}