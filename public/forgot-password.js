// =====================================================
// GET ELEMENTS FROM HTML
// =====================================================

// Get the form from forgot-password.html
const form =
    document.getElementById("forgotPasswordForm");


// Get the email input
const emailInput =
    document.getElementById("email");


// Get the paragraph where we display messages
const message =
    document.getElementById("message");


// Get the Send Reset Link button
const resetButton =
    document.getElementById("resetButton");


// =====================================================
// WHEN USER SUBMITS THE FORM
// =====================================================

form.addEventListener("submit", async function(event) {

    /*
       Normally submitting a form reloads the page.

       preventDefault() stops that from happening.

       Instead, JavaScript will send the request
       to our Express backend.
    */

    event.preventDefault();


    // Get the email entered by the user
    const email =
        emailInput.value.trim();


    // =================================================
    // CHECK EMAIL
    // =================================================

    if (!email) {

        message.textContent =
            "Please enter your email address.";

        message.className = "error";

        return;
    }


    // =================================================
    // DISABLE BUTTON WHILE REQUEST IS PROCESSING
    // =================================================

    resetButton.disabled = true;

    resetButton.textContent = "Sending...";


    // Remove any previous message
    message.textContent = "";


    // =================================================
    // SEND EMAIL TO EXPRESS
    // =================================================

    try {

        /*
           fetch() sends a request to our backend.

           This URL must match the Express route:

           /api/auth/forgot-password
        */

        const response = await fetch(
            "/api/auth/forgot-password",
            {

                // We are sending information
                method: "POST",


                // Tell Express that we're sending JSON
                headers: {
                    "Content-Type": "application/json"
                },


                /*
                   Convert the email into JSON.

                   Example:

                   {
                       "email": "user@gmail.com"
                   }
                */

                body: JSON.stringify({

                    email: email

                })

            }
        );


        // Convert Express response back into JavaScript
        const data = await response.json();


        // Display the message sent by Express
        message.textContent = data.message;


        // If request was successful
        if (response.ok) {

            message.className = "success";

            // Clear email field
            form.reset();

        } else {

            // Backend returned an error
            message.className = "error";

        }


    } catch (error) {

        /*
           This happens if the browser cannot
           communicate with the server.
        */

        console.error(
            "Forgot password error:",
            error
        );


        message.textContent =
            "Something went wrong. Please try again.";

        message.className = "error";


    } finally {

        /*
           Enable the button again whether the
           request succeeded or failed.
        */

        resetButton.disabled = false;

        resetButton.textContent =
            "Send Reset Link";

    }

});