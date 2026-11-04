// =========================================================
// HAVENHUB LAND PAGE
// land.js
// =========================================================


document.addEventListener(
    "DOMContentLoaded",
    function () {


        // =================================================
        // GET ELEMENTS
        // =================================================

        const searchInput =
            document.getElementById(
                "searchInput"
            );


        const priceFilter =
            document.getElementById(
                "priceFilter"
            );


        const landTypeFilter =
            document.getElementById(
                "landTypeFilter"
            );


        const landSizeFilter =
            document.getElementById(
                "landSizeFilter"
            );


        const searchBtn =
            document.getElementById(
                "searchBtn"
            );


        const filterButtons =
            document.querySelectorAll(
                ".filter-btn"
            );


        const clearFilters =
            document.getElementById(
                "clearFilters"
            );


        const clearEmpty =
            document.getElementById(
                "clearEmpty"
            );


        const landCards =
            document.querySelectorAll(
                ".land-card"
            );


        const landGrid =
            document.getElementById(
                "landGrid"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
            );


        const resultsCount =
            document.getElementById(
                "resultsCount"
            );


        const menuToggle =
            document.getElementById(
                "menuToggle"
            );


        const navLinks =
            document.getElementById(
                "navLinks"
            );


        // Authentication

        const loginLink =
            document.getElementById(
                "loginLink"
            );


        const registerLink =
            document.getElementById(
                "registerLink"
            );


        const profileLink =
            document.getElementById(
                "profileLink"
            );



        // =================================================
        // ACTIVE LOCATION
        // =================================================

        let activeLocation = "all";



        // =================================================
        // FILTER LAND
        // =================================================

        function filterLand() {


            const searchTerm =
                searchInput.value
                    .trim()
                    .toLowerCase();


            const selectedPrice =
                priceFilter.value;


            const selectedType =
                landTypeFilter.value;


            const selectedSize =
                landSizeFilter.value;


            let visibleCount = 0;



            landCards.forEach(
                function (card) {


                    const title =
                        card.dataset.title
                            .toLowerCase();


                    const location =
                        card.dataset.location
                            .toLowerCase();


                    const price =
                        Number(
                            card.dataset.price
                        );


                    const landType =
                        card.dataset.type
                            .toLowerCase();


                    const landSize =
                        Number(
                            card.dataset.size
                        );



                    // =====================================
                    // LOCATION
                    // =====================================

                    const matchesLocation =
                        activeLocation === "all" ||
                        location.includes(
                            activeLocation
                        );



                    // =====================================
                    // SEARCH
                    // =====================================

                    const matchesSearch =
                        searchTerm === "" ||
                        title.includes(
                            searchTerm
                        ) ||
                        location.includes(
                            searchTerm
                        ) ||
                        landType.includes(
                            searchTerm
                        );



                    // =====================================
                    // PRICE
                    // =====================================

                    const matchesPrice =
                        selectedPrice === "all" ||
                        price <=
                            Number(selectedPrice);



                    // =====================================
                    // LAND TYPE
                    // =====================================

                    const matchesType =
                        selectedType === "all" ||
                        landType ===
                            selectedType;



                    // =====================================
                    // LAND SIZE
                    // =====================================

                    const matchesSize =
                        selectedSize === "all" ||
                        landSize <=
                            Number(selectedSize);



                    // =====================================
                    // FINAL RESULT
                    // =====================================

                    const shouldShow =
                        matchesLocation &&
                        matchesSearch &&
                        matchesPrice &&
                        matchesType &&
                        matchesSize;



                    card.hidden =
                        !shouldShow;



                    if (shouldShow) {

                        visibleCount++;

                    }

                }
            );



            // =================================================
            // RESULTS COUNT
            // =================================================

            resultsCount.textContent =
                `${visibleCount} ${
                    visibleCount === 1
                        ? "Land Listing"
                        : "Land Listings"
                }`;



            // =================================================
            // EMPTY STATE
            // =================================================

            if (visibleCount === 0) {

                landGrid.hidden = true;

                emptyState.hidden = false;

            } else {

                landGrid.hidden = false;

                emptyState.hidden = true;

            }

        }



        // =================================================
        // LOCATION FILTERS
        // =================================================

        filterButtons.forEach(
            function (button) {


                button.addEventListener(
                    "click",
                    function () {


                        filterButtons.forEach(
                            function (btn) {

                                btn.classList.remove(
                                    "active"
                                );

                            }
                        );


                        button.classList.add(
                            "active"
                        );


                        activeLocation =
                            button.dataset.location;


                        filterLand();

                    }
                );

            }
        );



        // =================================================
        // SEARCH BUTTON
        // =================================================

        searchBtn.addEventListener(
            "click",
            function () {


                filterLand();


                document
                    .querySelector(
                        ".main-content"
                    )
                    .scrollIntoView({
                        behavior: "smooth"
                    });

            }
        );



        // =================================================
        // LIVE SEARCH
        // =================================================

        searchInput.addEventListener(
            "input",
            function () {

                filterLand();

            }
        );



        // =================================================
        // PRICE FILTER
        // =================================================

        priceFilter.addEventListener(
            "change",
            function () {

                filterLand();

            }
        );



        // =================================================
        // LAND TYPE
        // =================================================

        landTypeFilter.addEventListener(
            "change",
            function () {

                filterLand();

            }
        );



        // =================================================
        // LAND SIZE
        // =================================================

        landSizeFilter.addEventListener(
            "change",
            function () {

                filterLand();

            }
        );



        // =================================================
        // RESET FILTERS
        // =================================================

        function resetFilters() {


            searchInput.value = "";

            priceFilter.value = "all";

            landTypeFilter.value = "all";

            landSizeFilter.value = "all";

            activeLocation = "all";


            filterButtons.forEach(
                function (button) {

                    button.classList.toggle(
                        "active",
                        button.dataset.location ===
                            "all"
                    );

                }
            );


            filterLand();

        }



        // =================================================
        // CLEAR FILTERS
        // =================================================

        clearFilters.addEventListener(
            "click",
            resetFilters
        );



        // =================================================
        // EMPTY STATE
        // =================================================

        if (clearEmpty) {

            clearEmpty.addEventListener(
                "click",
                resetFilters
            );

        }



        // =================================================
        // FAVORITES
        // =================================================

        document
            .querySelectorAll(
                ".favorite-btn"
            )
            .forEach(
                function (button) {


                    button.addEventListener(
                        "click",
                        function () {


                            const isSaved =
                                button.classList.toggle(
                                    "saved"
                                );


                            if (isSaved) {

                                button.textContent =
                                    "♥";


                                button.setAttribute(
                                    "aria-label",
                                    "Remove from favorites"
                                );

                            } else {

                                button.textContent =
                                    "♡";


                                button.setAttribute(
                                    "aria-label",
                                    "Save land listing"
                                );

                            }

                        }
                    );

                }
            );



        // =================================================
        // MOBILE MENU
        // =================================================

        if (
            menuToggle &&
            navLinks
        ) {


            menuToggle.addEventListener(
                "click",
                function () {


                    const isOpen =
                        navLinks.classList.toggle(
                            "open"
                        );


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



            navLinks
                .querySelectorAll("a")
                .forEach(
                    function (link) {


                        link.addEventListener(
                            "click",
                            function () {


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

                    }
                );

        }



        // =================================================
        // CHECK LOGIN STATUS
        // =================================================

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
                    await fetch(
                        "/api/me",
                        {
                            method: "GET",

                            credentials:
                                "include"
                        }
                    );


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



        // =================================================
        // INITIALIZE
        // =================================================

        filterLand();

        checkLoginStatus();

    }
);