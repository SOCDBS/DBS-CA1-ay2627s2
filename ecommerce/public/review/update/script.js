// TODO: Implement the code for the review update functionality
function callFirst() {
  return
}



const form=document.querySelector('#editForm')
form.addEventListener("submit", (event) => {
  //is this technically potentially maybe maybe maybe a race con. 
  // maybe theoretically but i dont think it matters
  event.preventDefault()
  //so now we want to get all the data from the form and send it to a fn that calls the backend to handle the form submission
  const id = document.getElementById("idInput").value
  const rating = document.getElementById("rangeStars").value
  const text = document.getElementById("reviewCont").value.trim()
  let data = {
    revid: id,
    rating: rating,
    text: text
  }
  editReview(data)
})

async function editReview(body) {
  const token = localStorage.getItem('token')
  try {
    const res = await fetch("/api/reviews/update", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body:JSON.stringify(body)
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.eligible;
      alert("review updated sucessfully");
    } else {
      alert(data.message)
      showError(data.message);
    }
  } catch (err) {
    console.error(err)
    showError("problem updating review.");
  }
}