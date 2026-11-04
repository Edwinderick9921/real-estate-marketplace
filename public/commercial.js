/* =========================================================
   HAVENHUB COMMERCIAL PAGE
   commercial.js
========================================================= */


/* =========================================================
   SELECT ELEMENTS
========================================================= */

const searchForm =
    document.getElementById("searchForm");

const searchInput =
    document.getElementById("searchInput");

const priceFilter =
    document.getElementById("priceFilter");

const typeFilter =
    document.getElementById("typeFilter");

const filterButtons =
    document.querySelectorAll(".filter-btn");

const commercialCards =
    document.querySelectorAll(".commercial-card");

const commercialGrid =
    document.getElementById("commercialGrid");

const resultsCount =
    document.getElementById("resultsCount");

const emptyState =
    document.getElementById("emptyState");

const clearFilters =
    document.getElementById("clearFilters");

const clearEmpty =
    document.getElementById("clearEmpty");

const menuToggle =
    document.getElementById("menuToggle");

const navLinks =
    document.getElementById("navLinks");

const loginLink =
    document.getElementById("loginLink");

const registerLink =
    document.getElementById("registerLink");

const profileLink =
    document.getElementById("profileLink");


/* =========================================================
   ACTIVE LOCATION
========================================================= */

let activeLocation = "all";


/* =========================================================
   FILTER COMMERCIAL LISTINGS
========================================================= */

function filterCommercial() {

    const searchTerm =
        searchInput.value
            .trim()
            .toLowerCase();

    const selectedPrice =
        priceFilter.value;

    const selectedType =
        typeFilter.value;

    let visibleCount = 0;


    commercialCards.forEach((card) => {

        const location =
            card.dataset.location.toLowerCase();

        const title =
            card.dataset.title.toLowerCase();

        const type =
            card.dataset.type.toLowerCase();

        const price =
            Number(card.dataset.price);


        /* LOCATION */

        const matchesLocation =
            activeLocation === "all" ||
            location.includes(activeLocation);


        /* SEARCH */

        const matchesSearch =
            !searchTerm ||
            title.includes(searchTerm) ||
            location.includes(searchTerm) ||
            type.includes(searchTerm);


        /* PRICE */

        const matchesPrice =
            selectedPrice === "all" ||
            price <= Number(selectedPrice);


        /* PROPERTY TYPE */

        const matchesType =
            selectedType === "all" ||
            type === selectedType;


        /* FINAL RESULT */

        const shouldShow =
            matchesLocation &&
            matchesSearch &&
            matchesPrice &&
            matchesType;


        card.hidden = !shouldShow;


        if (shouldShow) {
            visibleCount++;
        }

    });


    /* UPDATE RESULT COUNT */

    resultsCount.textContent =
        `${visibleCount} ${
            visibleCount === 1
                ? "listing"
                : "listings"
        }`;


    /* EMPTY STATE */

    emptyState.hidden =
        visibleCount !== 0;

    commercialGrid.hidden =
        visibleCount === 0;

}


/* =========================================================
   LOCATION FILTERS
========================================================= */

filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        filterButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        activeLocation =
            button.dataset.location;

        filterCommercial();

    });

});


/* =========================================================
   SEARCH
========================================================= */

searchForm.addEventListener("submit", (event) => {

    event.preventDefault();

    filterCommercial();

    document
        .querySelector(".main-content")
        .scrollIntoView({
            behavior: "smooth"
        });

});


/* =========================================================
   LIVE SEARCH
========================================================= */

searchInput.addEventListener(
    "input",
    filterCommercial
);


/* =========================================================
   PRICE FILTER
========================================================= */

priceFilter.addEventListener(
    "change",
    filterCommercial
);


/* =========================================================
   PROPERTY TYPE FILTER
========================================================= */

typeFilter.addEventListener(
    "change",
    filterCommercial
);


/* =========================================================
   RESET FILTERS
========================================================= */

function resetFilters() {

    searchInput.value = "";

    priceFilter.value = "all";

    typeFilter.value = "all";

    activeLocation = "all";


    filterButtons.forEach((button) => {

        button.classList.toggle(
            "active",
            button.dataset.location === "all"
        );

    });


    filterCommercial();

}


/* =========================================================
   CLEAR FILTERS BUTTON
========================================================= */

clearFilters.addEventListener(
    "click",
    resetFilters
);


/* =========================================================
   EMPTY STATE BUTTON
========================================================= */

clearEmpty.addEventListener(
    "click",
    resetFilters
);


/* =========================================================
   FAVORITE BUTTONS
========================================================= */

document
    .querySelectorAll(".favorite-btn")
    .forEach((button) => {

        button.addEventListener(
            "click",
            () => {

                const isSaved =
                    button.classList.toggle("saved");


                button.textContent =
                    isSaved
                        ? "♥"
                        : "♡";


                button.setAttribute(
                    "aria-label",
                    isSaved
                        ? "Remove from favorites"
                        : "Save listing"
                );

            }
        );

    });


/* =========================================================
   MOBILE MENU
========================================================= */

menuToggle.addEventListener(
    "click",
    () => {

        const isOpen =
            navLinks.classList.toggle("open");


        menuToggle.setAttribute(
            "aria-expanded",
            isOpen
        );


        menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation"
                : "Open navigation"
        );


        menuToggle.textContent =
            isOpen
                ? "✕"
                : "☰";

    }
);


/* =========================================================
   CLOSE MOBILE MENU
========================================================= */

navLinks
    .querySelectorAll("a")
    .forEach((link) => {

        link.addEventListener(
            "click",
            () => {

                navLinks.classList.remove(
                    "open"
                );

                menuToggle.textContent =
                    "☰";

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

                menuToggle.setAttribute(
                    "aria-label",
                    "Open navigation"
                );

            }
        );

    });


/* =========================================================
   CHECK LOGIN STATUS
========================================================= */

async function checkLoginStatus() {

    if (
        !loginLink ||
        !registerLink ||
        !profileLink
    ) {
        return;
    }


    try {

        const response =
            await fetch("/api/me", {
                method: "GET",
                credentials: "include"
            });


        const data =
            await response.json();


        if (data.loggedIn) {

            loginLink.style.display =
                "none";

            registerLink.style.display =
                "none";

            profileLink.style.display =
                "inline-block";

        } else {

            loginLink.style.display =
                "inline-block";

            registerLink.style.display =
                "inline-block";

            profileLink.style.display =
                "none";

        }

    } catch (error) {

        console.error(
            "Could not check login status:",
            error
        );

        loginLink.style.display =
            "inline-block";

        registerLink.style.display =
            "inline-block";

        profileLink.style.display =
            "none";

    }

}


/* =========================================================
   INITIAL LOAD
========================================================= */

filterCommercial();

checkLoginStatus();