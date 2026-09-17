/* =========================================
   DUDEMAKER JAVASCRIPT
========================================= */


/* =========================================
   SEARCH
========================================= */

const searchInput = document.getElementById("searchInput");

const userCards = document.querySelectorAll(".user-card");

const noResults = document.getElementById("noResults");


searchInput.addEventListener("input", function () {

    const searchValue =
        this.value.toLowerCase().trim();

    let visibleUsers = 0;


    userCards.forEach(function (card) {

        const name =
            card.dataset.name.toLowerCase();

        const interests =
            card.dataset.interests.toLowerCase();

        const location =
            card.dataset.location.toLowerCase();


        const matches =
            name.includes(searchValue) ||
            interests.includes(searchValue) ||
            location.includes(searchValue);


        if (matches) {

            card.style.display = "block";

            visibleUsers++;

        } else {

            card.style.display = "none";

        }

    });


    if (visibleUsers === 0) {

        noResults.style.display = "block";

    } else {

        noResults.style.display = "none";

    }

});


/* =========================================
   FILTER POPUP
========================================= */

const filterButton =
    document.getElementById("filterButton");

const filterPopup =
    document.getElementById("filterPopup");

const closeFilter =
    document.getElementById("closeFilter");

const applyFilter =
    document.getElementById("applyFilter");


/* Open filter */

filterButton.addEventListener("click", function () {

    filterPopup.classList.toggle("show");

});


/* Close filter */

closeFilter.addEventListener("click", function () {

    filterPopup.classList.remove("show");

});


/* =========================================
   DISTANCE FILTER
========================================= */

applyFilter.addEventListener("click", function () {

    const distanceValue =
        parseFloat(
            document.getElementById("distanceFilter").value
        );


    const genderValue =
        document.getElementById("genderFilter").value;


    let visibleUsers = 0;


    userCards.forEach(function (card) {

        const distanceText =
            card.querySelector(".distance strong").textContent;


        const distance =
            parseFloat(distanceText);


        const gender =
            card.querySelector(".user-info p").textContent
            .toLowerCase();


        let distanceMatches =
            distance <= distanceValue;


        let genderMatches =
            genderValue === "all" ||
            gender.includes(genderValue);


        if (distanceMatches && genderMatches) {

            card.style.display = "block";

            visibleUsers++;

        } else {

            card.style.display = "none";

        }

    });


    if (visibleUsers === 0) {

        noResults.style.display = "block";

    } else {

        noResults.style.display = "none";

    }


    filterPopup.classList.remove("show");

});


/* =========================================
   VIEW PROFILE
========================================= */

function viewProfile(name) {

    alert(
        "Opening " +
        name +
        "'s profile..."
    );

}


/* =========================================
   NAVIGATION
========================================= */

const navItems =
    document.querySelectorAll(".nav-item");


navItems.forEach(function (item) {

    item.addEventListener("click", function (event) {

        event.preventDefault();


        navItems.forEach(function (nav) {

            nav.classList.remove("active");

        });


        this.classList.add("active");

    });

});


/* =========================================
   CLOSE FILTER WHEN CLICKING OUTSIDE
========================================= */

document.addEventListener("click", function (event) {

    if (
        !filterPopup.contains(event.target) &&
        !filterButton.contains(event.target)
    ) {

        filterPopup.classList.remove("show");

    }

});