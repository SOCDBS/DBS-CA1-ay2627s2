// TODO: Implement the code to delete a review and its associated comments
//no real load at runtime code here or anything so it shouldnt even really need the callnext but we put it in just since yk itll throw an error
function callFirst() {
  return
  //truly the pinnacle of complexity watch out MIT here i come
}

async function deleteReview() {
  const token = localStorage.getItem('token')
  const reviewId = document.getElementById("idInput").value
  try {
    const req = await fetch("/api/reviews/delete", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body:JSON.stringify({reviewId})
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
