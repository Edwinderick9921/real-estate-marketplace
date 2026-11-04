// =========================================================
// HAVENHUB BnB PAGE
// bnb.js
// =========================================================

document.addEventListener("DOMContentLoaded", function () {

    // -----------------------------------------------------
    // SELECT ELEMENTS
    // -----------------------------------------------------

    const searchInput = document.getElementById("searchInput");
    const priceFilter = document.getElementById("priceFilter");
    const searchBtn = document.getElementById("searchBtn");

    const filterButtons =
        document.querySelectorAll(".filter-btn");

    const clearFilters =
        document.getElementById("clearFilters");

    const clearEmpty =
        document.getElementById("clearEmpty");

    const bnbCards =
        document.querySelectorAll(".bnb-card");

    const bnbGrid =
        document.getElementById("bnbGrid");

    const emptyState =
        document.getElementById("emptyState");

    const resultsCount =
        document.getElementById("resultsCount");

    const menuToggle =
        document.getElementById("menuToggle");

    const navLinks =
        document.getElementById("navLinks");

    // Authentication buttons
    const loginLink =
        document.getElementById("loginLink");

    const registerLink =
        document.getElementById("registerLink");

    const profileLink =
        document.getElementById("profileLink");


    // -----------------------------------------------------
    // ACTIVE LOCATION FILTER
    // -----------------------------------------------------

    let activeLocation = "all";


    // -----------------------------------------------------
    // FILTER BnBs
    // -----------------------------------------------------

    function filterBnBs() {

        const searchTerm =
            searchInput.value.trim().toLowerCase();

        const selectedPrice =
            priceFilter.value;

        let visibleCount = 0;


        bnbCards.forEach(function (card) {

            const title =
                card.dataset.title.toLowerCase();

            const location =
                card.dataset.location.toLowerCase();

            const price =
                Number(card.dataset.price);


            // Location filter
            const matchesLocation =
                activeLocation === "all" ||
                location.includes(activeLocation);


            // Search filter
            const matchesSearch =
                searchTerm === "" ||
                title.includes(searchTerm) ||
                location.includes(searchTerm);


            // Price filter
            const matchesPrice =
                selectedPrice === "all" ||
                price <= Number(selectedPrice);


            // Final result
            const shouldShow =
                matchesLocation &&
                matchesSearch &&
                matchesPrice;


            card.hidden = !shouldShow;


            if (shouldShow) {
                visibleCount++;
            }

        });


        // Update result count
        resultsCount.textContent =
            `${visibleCount} ${
                visibleCount === 1 ? "BnB" : "BnBs"
            }`;


        // Show / hide empty state
        if (visibleCount === 0) {

            bnbGrid.hidden = true;
            emptyState.hidden = false;

        } else {

            bnbGrid.hidden = false;
            emptyState.hidden = true;

        }

    }


    // -----------------------------------------------------
    // LOCATION FILTER BUTTONS
    // -----------------------------------------------------

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            // Remove active class
            filterButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });


            // Add active class
            button.classList.add("active");


            // Set selected location
            activeLocation =
                button.dataset.location;


            // Apply filters
            filterBnBs();

        });

    });


    // -----------------------------------------------------
    // SEARCH BUTTON
    // -----------------------------------------------------

    searchBtn.addEventListener("click", function () {

        filterBnBs();

        document
            .querySelector(".main-content")
            .scrollIntoView({
                behavior: "smooth"
            });

    });


    // -----------------------------------------------------
    // SEARCH WHILE TYPING
    // -----------------------------------------------------

    searchInput.addEventListener("input", function () {

        filterBnBs();

    });


    // -----------------------------------------------------
    // PRICE FILTER
    // -----------------------------------------------------

    priceFilter.addEventListener("change", function () {

        filterBnBs();

    });


    // -----------------------------------------------------
    // CLEAR FILTERS
    // -----------------------------------------------------

    function resetFilters() {

        // Clear search
        searchInput.value = "";

        // Reset price
        priceFilter.value = "all";

        // Reset location
        activeLocation = "all";


        // Reset filter buttons
        filterButtons.forEach(function (button) {

            button.classList.toggle(
                "active",
                button.dataset.location === "all"
            );

        });


        // Show all BnBs
        filterBnBs();

    }


    clearFilters.addEventListener(
        "click",
        resetFilters
    );


    // -----------------------------------------------------
    // EMPTY STATE CLEAR BUTTON
    // -----------------------------------------------------

    if (clearEmpty) {

        clearEmpty.addEventListener(
            "click",
            resetFilters
        );

    }


    // -----------------------------------------------------
    // FAVORITE BUTTONS
    // -----------------------------------------------------

    document
        .querySelectorAll(".favorite-btn")
        .forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    const isSaved =
                        button.classList.toggle("saved");


                    if (isSaved) {

                        button.textContent = "♥";

                        button.setAttribute(
                            "aria-label",
                            "Remove from favorites"
                        );

                    } else {

                        button.textContent = "♡";

                        button.setAttribute(
                            "aria-label",
                            "Save listing"
                        );

                    }

                }
            );

        });


    // -----------------------------------------------------
    // MOBILE MENU
    // -----------------------------------------------------

    if (menuToggle && navLinks) {

        menuToggle.addEventListener(
            "click",
            function () {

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
                    isOpen ? "✕" : "☰";

            }
        );


        // Close menu after clicking a link
        navLinks
            .querySelectorAll("a")
            .forEach(function (link) {

                link.addEventListener(
                    "click",
                    function () {

                        navLinks.classList.remove("open");

                        menuToggle.textContent = "☰";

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

    }


    // -----------------------------------------------------
    // CHECK LOGIN STATUS
    // -----------------------------------------------------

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

                // User is logged in
                loginLink.style.display = "none";

                registerLink.style.display = "none";

                profileLink.style.display =
                    "inline-block";

            } else {

                // User is not logged in
                loginLink.style.display =
                    "inline-block";

                registerLink.style.display =
                    "inline-block";

                profileLink.style.display = "none";

            }


        } catch (error) {

            console.error(
                "Could not check login status:",
                error
            );


            // Default to logged-out state
            loginLink.style.display =
                "inline-block";

            registerLink.style.display =
                "inline-block";

            profileLink.style.display = "none";

        }

    }


    // -----------------------------------------------------
    // INITIALIZE PAGE
    // -----------------------------------------------------

    filterBnBs();

    checkLoginStatus();

});