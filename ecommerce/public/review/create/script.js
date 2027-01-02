const form=document.querySelector('#reviewForm')
form.addEventListener("submit", (event) => {
  //is this technically potentially maybe maybe maybe a race con. 
  // maybe theoretically but i dont think it matters
  event.preventDefault()
  //so now we want to get all the data from the form and send it to a fn that calls the backend to handle the form submission
  const id = document.getElementById("productSelect").value
  const rating = document.getElementById("rangeStars").value
  const text = document.getElementById("reviewCont").value.trim()
  if (!id || !rating || !text) {
    alert("please complete all sections of the review before submitting")
    return
  }
  let data = {
    pid: id,
    rating: rating,
    text: text
  }
  submitReview(data)
})

// TODO: Implement the necessary code for create review functionality
function callFirst() {
  getReviewable()
}

async function getReviewable() {
  //so we wanna send an async request to the backend for a list of all the product names which our dear user can review
  const token = localStorage.getItem("token")
  try {
    const res = await fetch("/api/reviews/create/eligible", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log(data)
    if (data.success) {
      allProducts = data.eligible;
      loadList(allProducts);
    } else {
      showError(data.message);
    }
  } catch (err) {
    console.error(err)
    showError("Failed to load reviewable products. Please try again.");
  }
}

//uh so what was i even planning on doing here i dont really remember but thats ok because i said its ok

async function loadList(list) {
  //alright so for loading the list of products that can be reviewed what do we need to do?
  // firstly we need to check that there even are products to load
  // what format do they get returned as - array of objects
  if (list.length == 0) {
    return
  }
  //alright so now that we have only lists where theyre for sure products we get back 2 values the name and the id
  // but first we need to clear out the placeholder no products text
  document.getElementById("productsbody").innerHTML = `
    <div>
      <label for="productSelect" class="form-label">select a product to review</label>
      <select class="form-control" id="productSelect" size="9">
      </select>
    </div>
  `
//and then we need to add each individual element from the returned list so that we can have them all in the select
  list.forEach((e) => {
    document.getElementById("productSelect").innerHTML += `
    <option value="${e.id}">${e.name}</option>
    `
})
 //alright and that should hypothetically do it for the loading of the review form now we just need to make the submission handling 
}

async function submitReview(content) {
  let pid = content.pid
  let rating = content.rating
  let text = content.text
  const token = localStorage.getItem('token')
  try {
    const res = await fetch("/api/reviews/create", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({pid, rating, text}),
    });
    const data = await res.json()
    if (data.success) {
      alert("review created successfully")
    } else {
      alert("problem creating review")
    }
  } catch (err) {
    console.error(err)
    alert("server error")
  }
}