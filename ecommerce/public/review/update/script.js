// TODO: Implement the code for the review update functionality
function callFirst() {
  return
}



const form=document.querySelector('#reviewForm')
form.addEventListener("submit", (event) => {
  //is this technically potentially maybe maybe maybe a race con. 
  // maybe theoretically but i dont think it matters
  event.preventDefault()
  //so now we want to get all the data from the form and send it to a fn that calls the backend to handle the form submission
  const id = document.getElementById("reviewSelect").value
  const rating = document.getElementById("rangeStars").value
  const text = document.getElementById("reviewCont").value.trim()
  if (!id || !rating || !text) {
    alert("please complete all sections of the review before submitting")
    return
  }
  let data = {
    revid: id,
    rating: rating,
    text: text
  }
  editReview(data)
})

async function editReview() {
  const token = localStorage.getItem(token)
  try {
    const res = await fetch("/api/reviews/update", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.eligible;
      alert("review updated sucessfully");
    } else {
      showError(data.message);
    }
  } catch (err) {
    console.error(err)
    showError("problem updating review.");
  }
}