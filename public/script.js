
/* ============================================================
   HAVENHUB - MAIN JAVASCRIPT

   Handles:
   1. Property search
   2. Location filtering
   3. Clear search button
   4. Clear all filters
   5. Empty search results
   6. Mobile navigation
   7. Login status
   8. Footer copyright year

   IMPORTANT:
   This script filters existing listing cards only.
   It does not recreate, move, resize, or replace images.
============================================================ */

document.addEventListener("DOMContentLoaded", function () {

    // ========================================================
    // 1. GET HTML ELEMENTS
    // ========================================================

    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const clearSearchButton =
        document.getElementById("clearSearchButton");

    const locationFilter = document.getElementById("locationFilter");

    const listingGrid = document.getElementById("listingGrid");
    const listingCards = document.querySelectorAll(".listing-card");

    const emptyState = document.getElementById("emptyState");
    const clearFiltersButton = document.getElementById("clearFilters");

    const emptyStateClearFilters =
        document.getElementById("emptyStateClearFilters");

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    const currentYear = document.getElementById("currentYear");
    const featuredListings = document.getElementById("featuredListings");


    // ========================================================
    // 2. CATEGORY SEARCH ALIASES
    // ========================================================

    /*
     * These aliases allow visitors to search using different
     * words for the same type of listing.
     */

    const categoryAliases = {
        bnb: [
            "bnb",
            "b&b",
            "short stay",
            "short stays",
            "shortstay",
            "shortstays",
            "rental",
            "rentals",
            "accommodation",
            "holiday stay",
            "holiday rental",
            "getaway",
            "getaways"
        ],

        property: [
            "property",
            "properties",
            "house",
            "houses",
            "home",
            "homes",
            "apartment",
            "apartments",
            "real estate"
        ],

        land: [
            "land",
            "lands",
            "plot",
            "plots",
            "acreage"
        ],

        commercial: [
            "commercial",
            "commercial property",
            "office",
            "offices",
            "shop",
            "shops",
            "business premises"
        ]
    };


    // ========================================================
    // 3. NORMALIZE SEARCH TEXT
    // ========================================================

    /*
     * Convert text to lowercase and remove extra spaces.
     * This makes searches case-insensitive.
     */

    function normalizeSearchText(value) {
        return String(value || "")
            .toLowerCase()
            .trim()
            .replace(/\s+/g, " ");
    }


    // ========================================================
    // 4. CHECK LISTING CATEGORY ALIASES
    // ========================================================

    function matchesCategoryAlias(category, searchTerm) {

        if (!category || !searchTerm) {
            return false;
        }

        const aliases = categoryAliases[category] || [];

        return aliases.some(function (alias) {
            /*
             * Match a complete alias or a useful phrase.
             * Avoid treating every very short query as a category.
             */

            return (
                searchTerm === alias ||
                alias === searchTerm ||
                (
                    searchTerm.length >= 3 &&
                    (
                        alias.startsWith(searchTerm) ||
                        searchTerm.startsWith(alias)
                    )
                )
            );
        });
    }


    // ========================================================
    // 5. CHECK WHETHER A LISTING MATCHES THE SEARCH
    // ========================================================

    function matchesSearch(card, searchTerm) {

        // An empty search matches every listing.
        if (!searchTerm) {
            return true;
        }

        /*
         * Use data-title when available.
         * Fall back to the visible listing title.
         */

        const title = normalizeSearchText(
            card.dataset.title ||
            card.querySelector(".listing-title")?.textContent
        );

        const description = normalizeSearchText(
            card.querySelector(".listing-description")?.textContent
        );

        const location = normalizeSearchText(
            card.dataset.location ||
            card.querySelector(".listing-location")?.textContent
        );

        const category = normalizeSearchText(card.dataset.category);

        /*
         * Include all visible card content so users can also search
         * for features, prices, Wi-Fi, garden, and similar details.
         */

        const cardText = normalizeSearchText(card.textContent);

        // Search the title, description, location and card content.
        if (
            title.includes(searchTerm) ||
            description.includes(searchTerm) ||
            location.includes(searchTerm) ||
            category.includes(searchTerm) ||
            cardText.includes(searchTerm)
        ) {
            return true;
        }

        // Match alternative names for listing categories.
        if (matchesCategoryAlias(category, searchTerm)) {
            return true;
        }

        return false;
    }


    // ========================================================
    // 6. CHECK WHETHER A LISTING MATCHES THE LOCATION
    // ========================================================

    function matchesLocation(card, selectedLocation) {

        // No selected location means all locations are allowed.
        if (!selectedLocation) {
            return true;
        }

        const cardLocation = normalizeSearchText(
            card.dataset.location ||
            card.querySelector(".listing-location")?.textContent
        );

        /*
         * Supports values such as:
         * data-location="Naivasha Nakuru"
         *
         * Selecting either Naivasha or Nakuru will match.
         */

        return cardLocation.includes(
            normalizeSearchText(selectedLocation)
        );
    }


    // ========================================================
    // 7. UPDATE THE CLEAR-SEARCH BUTTON
    // ========================================================

    function updateClearSearchButton() {

        if (!searchInput || !clearSearchButton) {
            return;
        }

        const hasSearchText = searchInput.value.trim().length > 0;

        clearSearchButton.hidden = !hasSearchText;
    }


    // ========================================================
    // 8. FILTER EXISTING LISTINGS
    // ========================================================

    function filterListings() {

        const searchTerm = normalizeSearchText(
            searchInput?.value
        );

        const selectedLocation = normalizeSearchText(
            locationFilter?.value
        );

        let visibleCount = 0;

        listingCards.forEach(function (card) {

            const searchMatches = matchesSearch(
                card,
                searchTerm
            );

            const locationMatches = matchesLocation(
                card,
                selectedLocation
            );

            const shouldShow = searchMatches && locationMatches;

            /*
             * Hide unmatched cards without changing their HTML,
             * image elements, order, or dimensions.
             */

            card.hidden = !shouldShow;

            if (shouldShow) {
                visibleCount++;
            }
        });

        // Show the existing empty-results message when needed.
        if (emptyState) {
            emptyState.hidden = visibleCount > 0;
        }

        // Keep the original listing grid in place.
        if (listingGrid) {
            listingGrid.hidden = false;
        }

        // Update the clear-search button.
        updateClearSearchButton();

        // Update an optional results counter, if present.
        const resultsCount = document.getElementById("resultsCount");

        if (resultsCount) {
            resultsCount.textContent =
                visibleCount +
                (visibleCount === 1
                    ? " listing found"
                    : " listings found");
        }
    }


    // ========================================================
    // 9. CLEAR ONLY THE SEARCH INPUT
    // ========================================================

    /*
     * The X button clears the keyword but keeps the selected
     * location filter.
     */

    if (clearSearchButton) {

        clearSearchButton.addEventListener("click", function () {

            if (searchInput) {
                searchInput.value = "";
                searchInput.focus();
            }

            filterListings();
        });
    }


    // ========================================================
    // 10. SEARCH WHILE TYPING
    // ========================================================

    if (searchInput) {

        searchInput.addEventListener("input", function () {
            filterListings();
        });

        // Handle the browser's native search-clear event.
        searchInput.addEventListener("search", function () {
            filterListings();
        });
    }


    // ========================================================
    // 11. SUBMIT THE SEARCH FORM
    // ========================================================

    if (searchForm) {

        searchForm.addEventListener("submit", function (event) {

            // Prevent the browser from reloading the page.
            event.preventDefault();

            filterListings();

            // Bring the listings into view after searching.
            if (featuredListings) {
                featuredListings.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }


    // ========================================================
    // 12. LOCATION FILTER
    // ========================================================

    if (locationFilter) {

        locationFilter.addEventListener("change", function () {
            filterListings();
        });
    }


    // ========================================================
    // 13. CLEAR ALL FILTERS
    // ========================================================

    function resetAllFilters() {

        if (searchInput) {
            searchInput.value = "";
        }

        if (locationFilter) {
            locationFilter.value = "";
        }

        filterListings();
    }


    // Main Clear Filters button.
    if (clearFiltersButton) {

        clearFiltersButton.addEventListener("click", function () {
            resetAllFilters();
        });
    }


    // Clear Filters button in the empty-results message.
    if (emptyStateClearFilters) {

        emptyStateClearFilters.addEventListener("click", function () {

            resetAllFilters();

            if (searchInput) {
                searchInput.focus();
            }
        });
    }


    // ========================================================
    // 14. MOBILE NAVIGATION
    // ========================================================

    if (menuToggle && mainNav) {

        menuToggle.addEventListener("click", function () {

            const isOpen = mainNav.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
            );

            menuToggle.textContent = isOpen ? "✕" : "☰";
        });


        // Close the menu after a navigation link is selected.
        mainNav.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                mainNav.classList.remove("open");

                menuToggle.setAttribute("aria-expanded", "false");

                menuToggle.setAttribute(
                    "aria-label",
                    "Open navigation menu"
                );

                menuToggle.textContent = "☰";
            });
        });


        // Close the mobile menu when returning to desktop width.
        window.addEventListener("resize", function () {

            if (window.innerWidth > 850) {

                mainNav.classList.remove("open");

                menuToggle.setAttribute("aria-expanded", "false");

                menuToggle.setAttribute(
                    "aria-label",
                    "Open navigation menu"
                );

                menuToggle.textContent = "☰";
            }
        });
    }


    // ========================================================
    // 15. FOOTER COPYRIGHT YEAR
    // ========================================================

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }


    // ========================================================
    // 16. CHECK LOGIN STATUS
    // ========================================================

    async function checkLoginStatus() {

        const loginLink = document.getElementById("loginLink");
        const registerLink = document.getElementById("registerLink");
        const profileLink = document.getElementById("profileLink");

        try {

            const response = await fetch("/api/me", {
                method: "GET",
                credentials: "include",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Unable to check login status.");
            }

            const data = await response.json();
            const isLoggedIn = data.loggedIn === true;

            if (loginLink) {
                loginLink.hidden = isLoggedIn;
            }

            if (registerLink) {
                registerLink.hidden = isLoggedIn;
            }

            if (profileLink) {
                profileLink.hidden = !isLoggedIn;
            }

        } catch (error) {

            /*
             * If the backend is unavailable, keep public login
             * and registration links visible.
             */

            if (loginLink) {
                loginLink.hidden = false;
            }

            if (registerLink) {
                registerLink.hidden = false;
            }

            if (profileLink) {
                profileLink.hidden = true;
            }

            console.info(
                "HavenHub login status is currently unavailable."
            );
        }
    }


    // ========================================================
    // 17. INITIALIZE THE HOMEPAGE
    // ========================================================

    filterListings();
    updateClearSearchButton();
    checkLoginStatus();

});
