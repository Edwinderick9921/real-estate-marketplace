const form =
    document.getElementById(
        "resetPasswordForm"
    );

const passwordInput =
    document.getElementById(
        "password"
    );

const confirmPasswordInput =
    document.getElementById(
        "confirmPassword"
    );

const message =
    document.getElementById(
        "message"
    );

const resetButton =
    document.getElementById(
        "resetButton"
    );


// ======================================================
// GET TOKEN FROM URL
// ======================================================

const urlParams =
    new URLSearchParams(
        window.location.search
    );

const token =
    urlParams.get("token");


// ======================================================
// CHECK TOKEN
// ======================================================

if (!token) {

    message.textContent =
        "Invalid password reset link.";

    message.style.color =
        "red";

    resetButton.disabled =
        true;
}


// ======================================================
// RESET PASSWORD
// ======================================================

form.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        // ==============================================
        // CHECK TOKEN
        // ==============================================

        if (!token) {

            message.textContent =
                "Invalid or missing reset token.";

            message.style.color =
                "red";

            return;
        }


        const password =
            passwordInput.value;

        const confirmPassword =
            confirmPasswordInput.value;


        // ==============================================
        // PASSWORD LENGTH
        // ==============================================

        if (
            password.length < 6
        ) {

            message.textContent =
                "Password must be at least 6 characters.";

            message.style.color =
                "red";

            return;
        }


        // ==============================================
        // PASSWORD MATCH
        // ==============================================

        if (
            password !== confirmPassword
        ) {

            message.textContent =
                "Passwords do not match.";

            message.style.color =
                "red";

            return;
        }


        resetButton.disabled =
            true;

        resetButton.textContent =
            "Resetting...";

        message.textContent =
            "";


        try {

            const response =
                await fetch(
                    "/api/auth/reset-password",
                    {

                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({

                                token:
                                    token,

                                password:
                                    password

                            })
                    }
                );


            const data =
                await response.json();


            if (data.success) {

                message.textContent =
                    data.message;

                message.style.color =
                    "green";


                form.reset();


                // ======================================
                // SEND USER TO LOGIN
                // ======================================

                setTimeout(
                    function () {

                        window.location.href =
                            "login.html";

                    },
                    2000
                );

            } else {

                message.textContent =
                    data.message ||
                    "Unable to reset password.";

                message.style.color =
                    "red";
            }


        } catch (error) {

            console.error(
                "Reset password error:",
                error
            );

            message.textContent =
                "Unable to connect to the server.";

            message.style.color =
                "red";

        } finally {

            resetButton.disabled =
                false;

            resetButton.textContent =
                "Reset Password";
        }

    }
);