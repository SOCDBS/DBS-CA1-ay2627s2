function callFirst() {
  getReviews()
}

async function getReviews() {
  const token = localStorage.getItem('token')
  try {
    const req = await fetch("/api/reviews/retrieve/all", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    })
    const res = await req.json()
    if (res.success) {
      loadReviews(res.reviews)
    } else {
      showError(res.message)
    }
  } catch (err) {
    console.error(err)
    showError("couldnt fetch user reviews")
  }
}

async function loadReviews(revs) {
  //so here we have the part which loads all the users reviews
  if (revs.length == 0) {
    return
  }
  console.log(revs)
  //alright now that thats out of the way the "fun" part (we design the card and stuff)
  document.getElementById("reviews").innerHTML = ``
  //clear the placeholder text
  revs.forEach((e) => {
    //so firstly we wanna sort out the stars
    // just for loop it ig
    let stars = ""
    for (x = 1; x <= e.rating; x++){
      console.log("for")
      stars = stars +" &#11088;"
    }
    console.log(e.updated)
    //so now we have the stars done we just need to add it in to the area
    document.getElementById("reviews").innerHTML += `
    <div class="card" style="width: 20rem;">    
        <div class="card-body">
            <h4>Review ID: ${e.id}</h4>
            <p>Product Name: ${e.name}</p>
            <p>Rating: ${stars}</i>
            <p>Review text: ${e.text}</p>
            <p>Last updated: ${e.updated}</p>
            <div class="row">                    
              <div class="d-grid gap-2 col-6">
                <a class="btn-solid theme-primary" href="/review/update/">Update</a>
              </div>
              <div class="d-grid gap-2 col-6">
                <a class="btn-solid theme-danger" href="/review/delete/">Delete</a>
              </div>
            </div>
        </div>
    </div>
    `
  })
}