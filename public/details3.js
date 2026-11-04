
/* =========================================================
   HAVENHUB - NAIROBI CITY APARTMENT
   File: details3.js

   Features:
   1. Property enquiry form submission
   2. Check-in and check-out date validation
   3. Payment method selection handling
   4. User-friendly success and error messages
   5. Prevents duplicate form submissions
   6. Updates the page dynamically
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================================
       1. PROPERTY CONFIGURATION
    ===================================================== */

    const PROPERTY_NAME = "Nairobi City Apartment";
    const PROPERTY_LOCATION = "Nairobi, Kenya";

    /*
       Pass the approved property ID in the URL, for example:
       details3.html?propertyId=123

       Replace 123 with the actual ID of this property
       in your HavenHub database.

       Your backend must recognize this property as approved.
    */

    const urlParams = new URLSearchParams(window.location.search);

    const PROPERTY_ID =
        urlParams.get("propertyId") ||
        document.body.dataset.propertyId ||
        null;


    /* =====================================================
       2. GET HTML ELEMENTS
    ===================================================== */

    const enquiryForm = document.getElementById("contactForm");

    const paymentForm = document.getElementById("paymentMethodForm");

    const checkinInput = document.getElementById("checkin");

    const checkoutInput = document.getElementById("checkout");

    const enquiryMessage = document.getElementById("enquiryMessage");

    const paymentMessage = document.getElementById("paymentMessage");


    /* =====================================================
       3. HELPER: DISPLAY STATUS MESSAGES
    ===================================================== */

    function showMessage(element, message, type) {

        if (!element) {
            return;
        }

        element.textContent = message;

        element.classList.remove(
            "success",
            "error",
            "info"
        );

        if (type) {
            element.classList.add(type);
        }

        element.style.display = "block";
    }


    /* =====================================================
       4. HELPER: GET TODAY'S LOCAL DATE
    ===================================================== */

    function getLocalDateString() {

        const today = new Date();

        const year = today.getFullYear();

        const month = String(
            today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            today.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    /* =====================================================
       5. SET MINIMUM BOOKING DATES

       Guests cannot select dates in the past.
    ===================================================== */

    const today = getLocalDateString();

    if (checkinInput) {
        checkinInput.min = today;
    }

    if (checkoutInput) {
        checkoutInput.min = today;
    }


    /* =====================================================
       6. VALIDATE CHECK-IN DATE
    ===================================================== */

    if (checkinInput && checkoutInput) {

        checkinInput.addEventListener("change", function () {

            const checkinDate = checkinInput.value;

            // Require checkout to be after check-in.
            if (checkinDate) {

                checkoutInput.min = checkinDate;

                if (
                    checkoutInput.value &&
                    checkoutInput.value <= checkinDate
                ) {
                    checkoutInput.value = "";
                }
            } else {
                checkoutInput.min = getLocalDateString();
            }

            if (enquiryMessage) {
                enquiryMessage.textContent = "";
            }
        });


        /* ================================================
           7. VALIDATE CHECK-OUT DATE
        ================================================ */

        checkoutInput.addEventListener("change", function () {

            const checkinDate = checkinInput.value;

            const checkoutDate = checkoutInput.value;

            if (
                checkinDate &&
                checkoutDate &&
                checkoutDate <= checkinDate
            ) {
                checkoutInput.value = "";

                showMessage(
                    enquiryMessage,
                    "Check-out must be after the check-in date.",
                    "error"
                );

                checkoutInput.focus();
            } else if (enquiryMessage) {
                enquiryMessage.textContent = "";
            }
        });
    }


    /* =====================================================
       8. SUBMIT PROPERTY ENQUIRY
    ===================================================== */

    if (enquiryForm) {

        enquiryForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            /*
               Prevent an enquiry from being submitted without
               a real property ID. Your backend checks approved
               properties before saving enquiries.
            */

            if (!PROPERTY_ID) {

                showMessage(
                    enquiryMessage,
                    "The property ID is missing. Open this page with the approved property's database ID, for example details3.html?propertyId=123.",
                    "error"
                );

                return;
            }


            /* =============================================
               COLLECT FORM VALUES
            ============================================= */

            const name =
                document.getElementById("name")?.value.trim() || "";

            const email =
                document.getElementById("email")?.value.trim() || "";

            const phone =
                document.getElementById("phone")?.value.trim() || "";

            const checkin =
                checkinInput?.value || "";

            const checkout =
                checkoutInput?.value || "";

            const message =
                document.getElementById("message")?.value.trim() || "";


            /* =============================================
               VALIDATE REQUIRED FIELDS
            ============================================= */

            if (
                !name ||
                !email ||
                !phone ||
                !checkin ||
                !checkout
            ) {

                showMessage(
                    enquiryMessage,
                    "Please complete all required fields.",
                    "error"
                );

                return;
            }


            if (checkin < getLocalDateString()) {

                showMessage(
                    enquiryMessage,
                    "Check-in cannot be in the past.",
                    "error"
                );

                return;
            }


            if (checkout <= checkin) {

                showMessage(
                    enquiryMessage,
                    "Check-out must be after check-in.",
                    "error"
                );

                return;
            }


            /* =============================================
               PREPARE REQUEST DATA

               These fields should match the requirements
               of your Express /send-enquiry endpoint.
            ============================================= */

            const enquiryData = {
                name: name,
                email: email,
                phone: phone,
                checkin: checkin,
                checkout: checkout,
                message: message,
                propertyId: PROPERTY_ID,
                listing: PROPERTY_NAME,
                location: PROPERTY_LOCATION
            };


            /* =============================================
               SUBMIT ENQUIRY TO THE BACKEND
            ============================================= */

            const submitButton =
                enquiryForm.querySelector(
                    'button[type="submit"]'
                );

            const originalButtonText = submitButton
                ? submitButton.textContent
                : "Send Enquiry";


            try {

                if (submitButton) {
                    submitButton.disabled = true;
                    submitButton.textContent = "Sending...";
                }

                showMessage(
                    enquiryMessage,
                    "Sending your enquiry...",
                    "info"
                );


                const response = await fetch("/send-enquiry", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    credentials: "same-origin",

                    body: JSON.stringify(enquiryData)

                });


                /* =========================================
                   READ SERVER RESPONSE
                ========================================= */

                const result = await response.json().catch(function () {
                    return {};
                });


                if (!response.ok) {

                    throw new Error(
                        result.message ||
                        result.error ||
                        "Unable to submit your enquiry. Please try again."
                    );
                }


                /* =========================================
                   SUCCESS
                ========================================= */

                showMessage(
                    enquiryMessage,
                    result.message ||
                    "Your enquiry has been submitted successfully. The host can follow up with you about availability.",
                    "success"
                );

                enquiryForm.reset();


                // Reset date limits after clearing the form.
                if (checkinInput) {
                    checkinInput.min = getLocalDateString();
                }

                if (checkoutInput) {
                    checkoutInput.min = getLocalDateString();
                }


            } catch (error) {

                console.error(
                    "HavenHub enquiry error:",
                    error
                );

                showMessage(
                    enquiryMessage,
                    error.message ||
                    "A network error occurred. Please check your connection and try again.",
                    "error"
                );


            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = originalButtonText;
                }
            }

        });
    }


    /* =====================================================
       9. PAYMENT METHOD SELECTION
    ===================================================== */

    if (paymentForm) {

        const paymentOptions = paymentForm.querySelectorAll(
            'input[name="paymentMethod"]'
        );


        paymentOptions.forEach(function (option) {

            option.addEventListener("change", function () {

                if (option.checked) {

                    showMessage(
                        paymentMessage,
                        `${option.value} selected. Continue when you are ready. No payment has been made.`,
                        "info"
                    );
                }

            });

        });


        /* ================================================
           10. HANDLE CONTINUE TO PAYMENT

           This does not charge the customer. A real payment
           requires a connected gateway and server endpoint.
        ================================================ */

        paymentForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const selectedPayment =
                paymentForm.querySelector(
                    'input[name="paymentMethod"]:checked'
                );


            if (!selectedPayment) {

                showMessage(
                    paymentMessage,
                    "Please select a payment method.",
                    "error"
                );

                return;
            }


            const method = selectedPayment.value;


            showMessage(
                paymentMessage,
                `${method} is selected. Online payments are not enabled yet. No money has been charged.`,
                "info"
            );

        });

    }


    /* =====================================================
       11. INITIAL PAGE SETUP
    ===================================================== */

    // Set sensible default date restrictions.
    if (checkinInput && !checkinInput.value) {
        checkinInput.min = getLocalDateString();
    }

    if (checkoutInput && !checkoutInput.value) {
        checkoutInput.min = getLocalDateString();
    }


    // Add an identifying data attribute for debugging.
    document.body.dataset.propertyName = PROPERTY_NAME;

    console.log(
        "HavenHub details3.js loaded successfully:",
        PROPERTY_NAME
    );

});
