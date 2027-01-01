const { query } = require("../config/database");

const getEligible = async (id) =>{
  const result = await query("select * from get_eligible($1)", [id])
  return result.rows
}


const deleteReview = async (data) => {
  const res = await query("select * from delete_review ($1,$2)", [data.user, data.reviewId])
  return res.rows
}

const checkEditable = async (data) => {
  const res = await query("select * from check_editable ($1)", data)
  return res.rows
}

const createReview = async (data) => {
  const res = await query("select * from create_review ($1,$2,$3,$4)", [data.pid,data.rating,data.text,data.uid])
  return res.rows
}