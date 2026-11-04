
document.addEventListener("DOMContentLoaded", function () {

    /* ==================================================
       GET PAGE ELEMENTS
    ================================================== */

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    const authLinks = document.getElementById("authLinks");
    const userLinks = document.getElementById("userLinks");
    const userName = document.getElementById("userName");
    const logoutButton = document.getElementById("logoutButton");

    const favoriteButton = document.getElementById("favoriteButton");
    const shareButton = document.getElementById("shareButton");

    const contactForm = document.getElementById("contactForm");

    const checkInInput = document.getElementById("checkin");
    const checkOutInput = document.getElementById("checkout");

    const paymentMethodForm =
        document.getElementById("paymentMethodForm");

    const paymentMessage =
        document.getElementById("paymentMessage");

    const propertyId =
        new URLSearchParams(window.location.search).get("propertyId") ||
        "cozy-weekend-getaway";


    /* ==================================================
       MOBILE NAVIGATION
    ================================================== */

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", function () {
            const isOpen = navLinks.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation menu" : "Open navigation menu"
            );
        });

        navLinks.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                navLinks.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }


    /* ==================================================
       LOGIN STATUS
    ================================================== */

    function showLoggedOutState() {
        if (authLinks) {
            authLinks.style.display = "";
        }

        if (userLinks) {
            userLinks.style.display = "none";
        }
    }

    function showLoggedInState(user) {
        if (authLinks) {
            authLinks.style.display = "none";
        }

        if (userLinks) {
            userLinks.style.display = "flex";
        }

        if (userName) {
            userName.textContent =
                user.name ||
                user.fullName ||
                user.username ||
                user.email ||
                "My Account";
        }
    }

    async function checkLoginStatus() {
        if (!authLinks && !userLinks) return;

        try {
            const response = await fetch("/api/me", {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json"
                }
            });

            if (!response.ok) {
                showLoggedOutState();
                return;
            }

            const data = await response.json();

            if (
                data.user === null ||
                data.loggedIn === false ||
                data.authenticated === false
            ) {
                showLoggedOutState();
                return;
            }

            const user =
                data.user && typeof data.user === "object"
                    ? data.user
                    : data;

            const loggedIn =
                data.loggedIn === true ||
                data.authenticated === true ||
                Boolean(
                    user &&
                    typeof user === "object" &&
                    (
                        user.id ||
                        user.email ||
                        user.name ||
                        user.fullName
                    )
                );

            if (loggedIn) {
                showLoggedInState(user);
            } else {
                showLoggedOutState();
            }
        } catch (error) {
            console.error("Unable to check login status:", error);
            showLoggedOutState();
        }
    }

    checkLoginStatus();


    /* ==================================================
       LOGOUT
       USE THE SAME ROUTE AS PROFILE.JS
    ================================================== */

    if (logoutButton) {
        logoutButton.addEventListener("click", function (event) {
            event.preventDefault();

            window.location.href = "/logout";
        });
    }


    /* ==================================================
       SAVE / UNSAVE PROPERTY
    ================================================== */

    const favoriteStorageKey =
        "havenhub_favorite_" + propertyId;

    function updateFavoriteButton(isFavorite) {
        if (!favoriteButton) return;

        favoriteButton.classList.toggle("active", isFavorite);
        favoriteButton.setAttribute("aria-pressed", String(isFavorite));

        favoriteButton.textContent = isFavorite
            ? "♥ Saved"
            : "♡ Save Property";
    }

    if (favoriteButton) {
        let isFavorite = false;

        try {
            isFavorite =
                localStorage.getItem(favoriteStorageKey) === "true";
        } catch (error) {
            console.warn("Unable to access saved properties:", error);
        }

        updateFavoriteButton(isFavorite);

        favoriteButton.addEventListener("click", function () {
            isFavorite = !isFavorite;

            try {
                localStorage.setItem(
                    favoriteStorageKey,
                    String(isFavorite)
                );
            } catch (error) {
                console.warn("Unable to save favorite:", error);
            }

            updateFavoriteButton(isFavorite);
        });
    }


    /* ==================================================
       PROPERTY IMAGE GALLERY
    ================================================== */

    const mainImage = document.querySelector(".main-image img");
    const galleryImages = document.querySelectorAll(".gallery-side img");

    if (mainImage && galleryImages.length > 0) {
        galleryImages.forEach(function (thumbnail) {
            thumbnail.style.cursor = "pointer";
            thumbnail.setAttribute("tabindex", "0");
            thumbnail.setAttribute("role", "button");

            function showImage() {
                const previousSrc = mainImage.src;
                const previousAlt = mainImage.alt;

                mainImage.src = thumbnail.src;
                mainImage.alt = thumbnail.alt || "Property image";

                thumbnail.src = previousSrc;
                thumbnail.alt = previousAlt || "Property image";
            }

            thumbnail.addEventListener("click", showImage);

            thumbnail.addEventListener("keydown", function (event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    showImage();
                }
            });
        });
    }


    /* ==================================================
       SHARE PROPERTY
    ================================================== */

    if (shareButton) {
        shareButton.addEventListener("click", async function () {
            const shareData = {
                title: document.title || "HavenHub Property",
                text: "Take a look at this property on HavenHub.",
                url: window.location.href
            };

            try {
                if (navigator.share) {
                    await navigator.share(shareData);
                } else if (
                    navigator.clipboard &&
                    window.isSecureContext
                ) {
                    await navigator.clipboard.writeText(shareData.url);
                    alert("Property link copied to clipboard!");
                } else {
                    window.prompt("Copy this property link:", shareData.url);
                }
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Unable to share property:", error);
                    window.prompt("Copy this property link:", shareData.url);
                }
            }
        });
    }


    /* ==================================================
       CHECK-IN / CHECK-OUT DATES
    ================================================== */

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function getNextDateString(dateString) {
        const date = new Date(dateString + "T12:00:00");
        date.setDate(date.getDate() + 1);

        return formatDate(date);
    }

    function updateCheckoutDate() {
        if (!checkInInput || !checkOutInput) return;

        const today = formatDate(new Date());
        const checkInDate = checkInInput.value;

        checkOutInput.min = checkInDate
            ? getNextDateString(checkInDate)
            : getNextDateString(today);

        if (
            checkInDate &&
            checkOutInput.value &&
            checkOutInput.value <= checkInDate
        ) {
            checkOutInput.value = "";
        }
    }

    if (checkInInput && checkOutInput) {
        const today = formatDate(new Date());

        checkInInput.min = today;

        if (checkInInput.value && checkInInput.value < today) {
            checkInInput.value = "";
        }

        checkInInput.addEventListener("change", updateCheckoutDate);

        updateCheckoutDate();
    }


    /* ==================================================
       PROPERTY ENQUIRY FORM
    ================================================== */

    if (contactForm) {
        contactForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            const formData = new FormData(contactForm);

            const enquiry = {
                propertyId:
                    contactForm.dataset.propertyId || propertyId,

                listing: "Cozy Weekend Getaway",
                location: "Naivasha, Nakuru County",

                name: String(formData.get("name") || "").trim(),
                email: String(formData.get("email") || "").trim(),
                phone: String(formData.get("phone") || "").trim(),

                checkin: String(formData.get("checkin") || ""),
                checkout: String(formData.get("checkout") || ""),

                message: String(formData.get("message") || "").trim()
            };

            if (
                !enquiry.name ||
                !enquiry.email ||
                !enquiry.phone ||
                !enquiry.message
            ) {
                alert("Please complete all required fields.");
                return;
            }

            if (
                enquiry.checkin &&
                enquiry.checkout &&
                enquiry.checkout <= enquiry.checkin
            ) {
                alert("Check-out must be after check-in.");
                return;
            }

            const submitButton = contactForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            const originalText = submitButton
                ? (
                    submitButton.tagName === "INPUT"
                        ? submitButton.value
                        : submitButton.textContent
                )
                : "";

            if (submitButton) {
                submitButton.disabled = true;

                if (submitButton.tagName === "INPUT") {
                    submitButton.value = "Sending enquiry...";
                } else {
                    submitButton.textContent = "Sending enquiry...";
                }
            }

            try {
                const response = await fetch("/send-enquiry", {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify(enquiry)
                });

                const result = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(
                        result.message ||
                        result.error ||
                        "Unable to send your enquiry."
                    );
                }

                alert(
                    result.message ||
                    "Your enquiry has been submitted successfully!"
                );

                contactForm.reset();
                updateCheckoutDate();
            } catch (error) {
                console.error("Enquiry submission error:", error);

                alert(
                    error.message ||
                    "Unable to submit your enquiry. Please try again."
                );
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;

                    if (submitButton.tagName === "INPUT") {
                        submitButton.value = originalText || "Send Enquiry";
                    } else {
                        submitButton.textContent = originalText || "Send Enquiry";
                    }
                }
            }
        });
    }


    /* ==================================================
       PAYMENT METHOD SELECTION
    ================================================== */

    function showPaymentMessage(message, isError) {
        if (!paymentMessage) return;

        paymentMessage.textContent = message;
        paymentMessage.classList.add("visible");
        paymentMessage.classList.toggle("error", Boolean(isError));
    }

    if (paymentMethodForm) {
        const paymentRadios = paymentMethodForm.querySelectorAll(
            'input[name="paymentMethod"]'
        );

        paymentRadios.forEach(function (radio) {
            radio.addEventListener("change", function () {
                paymentRadios.forEach(function (item) {
                    const option = item.closest(".payment-option");

                    if (option) {
                        option.classList.toggle(
                            "selected",
                            item.checked
                        );
                    }
                });

                const selectedOption = radio.closest(".payment-option");
                const label = selectedOption
                    ? selectedOption.querySelector("span:last-child")
                    : null;

                if (label) {
                    showPaymentMessage(
                        label.textContent.trim() + " selected.",
                        false
                    );
                }
            });
        });

        paymentMethodForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const selectedPayment = paymentMethodForm.querySelector(
                'input[name="paymentMethod"]:checked'
            );

            if (!selectedPayment) {
                showPaymentMessage(
                    "Please select a payment method.",
                    true
                );
                return;
            }

            showPaymentMessage(
                "Payment method selected. Secure payment processing must be connected before money can be charged or refunded.",
                false
            );
        });
    }


    /* ==================================================
       BUTTON DEFAULTS
    ================================================== */

    document.querySelectorAll("button").forEach(function (button) {
        if (!button.hasAttribute("type")) {
            button.setAttribute("type", "button");
        }
    });

});
