// =========================================================
// HAVENHUB PROPERTIES PAGE
// property.js
// =========================================================


document.addEventListener(
    "DOMContentLoaded",
    function () {


        // =================================================
        // GET HTML ELEMENTS
        // =================================================

        const searchInput =
            document.getElementById(
                "searchInput"
            );


        const priceFilter =
            document.getElementById(
                "priceFilter"
            );


        const typeFilter =
            document.getElementById(
                "typeFilter"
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


        const propertyCards =
            document.querySelectorAll(
                ".property-card"
            );


        const propertyGrid =
            document.getElementById(
                "propertyGrid"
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
        // FILTER PROPERTIES
        // =================================================

        function filterProperties() {


            const searchTerm =
                searchInput.value
                    .trim()
                    .toLowerCase();


            const selectedPrice =
                priceFilter.value;


            const selectedType =
                typeFilter.value;


            let visibleCount = 0;



            propertyCards.forEach(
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


                    const propertyType =
                        card.dataset.type
                            .toLowerCase();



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
                        propertyType.includes(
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
                    // TYPE
                    // =====================================

                    const matchesType =
                        selectedType === "all" ||
                        propertyType ===
                            selectedType;



                    // =====================================
                    // FINAL RESULT
                    // =====================================

                    const shouldShow =
                        matchesLocation &&
                        matchesSearch &&
                        matchesPrice &&
                        matchesType;



                    card.hidden =
                        !shouldShow;



                    if (shouldShow) {

                        visibleCount++;

                    }

                }
            );



            // =================================================
            // UPDATE RESULTS COUNT
            // =================================================

            resultsCount.textContent =
                `${visibleCount} ${
                    visibleCount === 1
                        ? "Property"
                        : "Properties"
                }`;



            // =================================================
            // EMPTY STATE
            // =================================================

            if (visibleCount === 0) {

                propertyGrid.hidden = true;

                emptyState.hidden = false;

            } else {

                propertyGrid.hidden = false;

                emptyState.hidden = true;

            }

        }



        // =================================================
        // LOCATION FILTER BUTTONS
        // =================================================

        filterButtons.forEach(
            function (button) {


                button.addEventListener(
                    "click",
                    function () {


                        // Remove active
                        filterButtons.forEach(
                            function (btn) {

                                btn.classList.remove(
                                    "active"
                                );

                            }
                        );


                        // Add active
                        button.classList.add(
                            "active"
                        );


                        // Set location
                        activeLocation =
                            button.dataset.location;


                        // Filter
                        filterProperties();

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


                filterProperties();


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

                filterProperties();

            }
        );



        // =================================================
        // PRICE FILTER
        // =================================================

        priceFilter.addEventListener(
            "change",
            function () {

                filterProperties();

            }
        );



        // =================================================
        // PROPERTY TYPE FILTER
        // =================================================

        typeFilter.addEventListener(
            "change",
            function () {

                filterProperties();

            }
        );



        // =================================================
        // RESET FILTERS
        // =================================================

        function resetFilters() {


            // Clear search

            searchInput.value = "";


            // Reset price

            priceFilter.value = "all";


            // Reset property type

            typeFilter.value = "all";


            // Reset location

            activeLocation = "all";


            // Reset buttons

            filterButtons.forEach(
                function (button) {

                    button.classList.toggle(
                        "active",
                        button.dataset.location ===
                            "all"
                    );

                }
            );


            // Show everything

            filterProperties();

        }



        // =================================================
        // CLEAR FILTERS BUTTON
        // =================================================

        clearFilters.addEventListener(
            "click",
            resetFilters
        );



        // =================================================
        // EMPTY STATE BUTTON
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
                                    "Save property"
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



            // Close menu after navigation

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


                    // Logged in

                    loginLink.style.display =
                        "none";


                    registerLink.style.display =
                        "none";


                    profileLink.style.display =
                        "inline-block";


                } else {


                    // Logged out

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


                // Default state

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

        filterProperties();

        checkLoginStatus();

    }
);