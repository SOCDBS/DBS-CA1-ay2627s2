// TODO: Implement the code to delete a review and its associated comments
//no real load at runtime code here or anything so it shouldnt even really need the callnext but we put it in just since yk itll throw an error
function callFirst() {
  return
  //truly the pinnacle of complexity watch out MIT here i come
}

function deleteReview() {
  //so firstly we wanna make sure that the input is actually a number
  const reviewId = document.getElementById("idInput").value
  if (isNaN(reviewId) || reviewId <= 0) {
    alert("review ID must be a positive whole number")
    return
  }
  //ok so now that we know its a number (reverify in backend) we send through the request
  deleteReview({reviewId: reviewId})
}

async function deleteReview(content) {
  const token = localStorage.getItem(token)
  try {
    const req = await fetch("api/reviews/delete", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body:JSON.stringify(content)
    })
    const res = await req.json()
    if (res.success) {
      alert("review deleted successfully")
    } else {
      showError(res.message)
    }
  } catch (err) {
    console.error(err)
    showError("server error")
  }
}
//alright so thats it for this page easy enough
