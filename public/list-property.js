
// ==========================================
// MOBILE NAVIGATION
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", function () {

    navMenu.classList.toggle("show");

});


// ==========================================
// FOOTER YEAR
// ==========================================

document.getElementById("year").textContent =
    new Date().getFullYear();


// ==========================================
// PROPERTY FORM
// ==========================================

const propertyForm =
    document.getElementById("propertyForm");

const submitBtn =
    document.getElementById("submitBtn");

const formMessage =
    document.getElementById("formMessage");


propertyForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    // Disable button
    submitBtn.disabled = true;

    submitBtn.textContent = "Submitting...";


    // Collect form data
    const formData = {

        propertyType:
            document.getElementById("propertyType").value,

        title:
            document.getElementById("title").value,

        location:
            document.getElementById("location").value,

        price:
            document.getElementById("price").value,

        description:
            document.getElementById("description").value,

        bedrooms:
            document.getElementById("bedrooms").value,

        bathrooms:
            document.getElementById("bathrooms").value,

        amenities:
            document.getElementById("amenities").value,

        ownerName:
            document.getElementById("ownerName").value,

        ownerEmail:
            document.getElementById("ownerEmail").value,

        ownerPhone:
            document.getElementById("ownerPhone").value,

        additionalInfo:
            document.getElementById("additionalInfo").value

    };


    try {

        const response = await fetch(
            "/list-property",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(formData)
            }
        );


        const result = await response.json();


        if (result.success) {

            formMessage.style.display = "block";

            formMessage.style.background = "#e4f4ed";
            formMessage.style.color = "#1d624f";

            formMessage.textContent =
                "Your property has been submitted successfully. We will review the information and contact you.";

            propertyForm.reset();

        } else {

            throw new Error(
                result.message ||
                "Failed to submit property."
            );

        }


    } catch (error) {

        console.error(error);

        formMessage.style.display = "block";

        formMessage.style.background = "#fdeaea";
        formMessage.style.color = "#a52b2b";

        formMessage.textContent =
            "Unable to submit your property. Please try again.";

    }


    // Enable button again
    submitBtn.disabled = false;

    submitBtn.textContent =
        "Submit Property";

});
