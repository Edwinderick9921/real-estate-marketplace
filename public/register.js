// =========================================
// HAVENHUB - REGISTER.JS
// =========================================


// =========================================
// GET HTML ELEMENTS
// =========================================

const registerForm =
    document.getElementById("registerForm");

const message =
    document.getElementById("message");

const registerButton =
    document.getElementById("registerButton");

const password =
    document.getElementById("password");

const confirmPassword =
    document.getElementById("confirmPassword");

const togglePassword =
    document.getElementById("togglePassword");

const toggleConfirmPassword =
    document.getElementById("toggleConfirmPassword");


// =========================================
// PASSWORD SHOW / HIDE
// =========================================

if (togglePassword && password) {

    togglePassword.addEventListener(
        "click",
        function () {

            if (password.type === "password") {

                password.type = "text";

                togglePassword.textContent = "🙈";

                togglePassword.setAttribute(
                    "aria-label",
                    "Hide password"
                );

            } else {

                password.type = "password";

                togglePassword.textContent = "👁";

                togglePassword.setAttribute(
                    "aria-label",
                    "Show password"
                );
            }
        }
    );
}


// =========================================
// CONFIRM PASSWORD SHOW / HIDE
// =========================================

if (toggleConfirmPassword && confirmPassword) {

    toggleConfirmPassword.addEventListener(
        "click",
        function () {

            if (confirmPassword.type === "password") {

                confirmPassword.type = "text";

                toggleConfirmPassword.textContent = "🙈";

                toggleConfirmPassword.setAttribute(
                    "aria-label",
                    "Hide password"
                );

            } else {

                confirmPassword.type = "password";

                toggleConfirmPassword.textContent = "👁";

                toggleConfirmPassword.setAttribute(
                    "aria-label",
                    "Show password"
                );
            }
        }
    );
}


// =========================================
// REGISTER FORM SUBMISSION
// =========================================

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            // =========================================
            // GET FORM VALUES
            // =========================================

            const nameInput =
                document.getElementById("name");

            const emailInput =
                document.getElementById("email");

            const phoneInput =
                document.getElementById("phone");

            const termsInput =
                document.getElementById("terms");


            const name =
                nameInput
                    ? nameInput.value.trim()
                    : "";

            const email =
                emailInput
                    ? emailInput.value.trim().toLowerCase()
                    : "";

            const phone =
                phoneInput
                    ? phoneInput.value.trim()
                    : "";

            const passwordValue =
                password
                    ? password.value
                    : "";

            const confirmPasswordValue =
                confirmPassword
                    ? confirmPassword.value
                    : "";

            const terms =
                termsInput
                    ? termsInput.checked
                    : false;


            // =========================================
            // CLEAR PREVIOUS MESSAGE
            // =========================================

            clearMessage();


            // =========================================
            // VALIDATE NAME
            // =========================================

            if (!name) {

                showMessage(
                    "Please enter your full name.",
                    "error"
                );

                if (nameInput) {
                    nameInput.focus();
                }

                return;
            }


            if (name.length < 2) {

                showMessage(
                    "Your name must contain at least 2 characters.",
                    "error"
                );

                if (nameInput) {
                    nameInput.focus();
                }

                return;
            }


            // =========================================
            // VALIDATE EMAIL
            // =========================================

            if (!email) {

                showMessage(
                    "Please enter your email address.",
                    "error"
                );

                if (emailInput) {
                    emailInput.focus();
                }

                return;
            }


            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (!emailPattern.test(email)) {

                showMessage(
                    "Please enter a valid email address.",
                    "error"
                );

                if (emailInput) {
                    emailInput.focus();
                }

                return;
            }


            // =========================================
            // VALIDATE PHONE
            // =========================================

            if (!phone) {

                showMessage(
                    "Please enter your phone number.",
                    "error"
                );

                if (phoneInput) {
                    phoneInput.focus();
                }

                return;
            }


            /*
             * Allows formats such as:
             *
             * 0712345678
             * 0722123456
             * +254712345678
             * 254712345678
             *
             * We only check that the number contains
             * a reasonable number of digits.
             */

            const phoneDigits =
                phone.replace(/\D/g, "");


            if (
                phoneDigits.length < 9 ||
                phoneDigits.length > 15
            ) {

                showMessage(
                    "Please enter a valid phone number.",
                    "error"
                );

                if (phoneInput) {
                    phoneInput.focus();
                }

                return;
            }


            // =========================================
            // VALIDATE PASSWORD
            // =========================================

            if (!passwordValue) {

                showMessage(
                    "Please create a password.",
                    "error"
                );

                if (password) {
                    password.focus();
                }

                return;
            }


            if (passwordValue.length < 6) {

                showMessage(
                    "Password must be at least 6 characters.",
                    "error"
                );

                if (password) {
                    password.focus();
                }

                return;
            }


            // =========================================
            // CONFIRM PASSWORD
            // =========================================

            if (!confirmPasswordValue) {

                showMessage(
                    "Please confirm your password.",
                    "error"
                );

                if (confirmPassword) {
                    confirmPassword.focus();
                }

                return;
            }


            if (
                passwordValue !==
                confirmPasswordValue
            ) {

                showMessage(
                    "Passwords do not match.",
                    "error"
                );

                if (confirmPassword) {
                    confirmPassword.focus();
                }

                return;
            }


            // =========================================
            // VALIDATE TERMS
            // =========================================

            if (!terms) {

                showMessage(
                    "Please accept the HavenHub terms and conditions.",
                    "error"
                );

                return;
            }


            // =========================================
            // DISABLE BUTTON
            // =========================================

            if (registerButton) {

                registerButton.disabled = true;

                registerButton.textContent =
                    "Creating Account...";
            }


            // =========================================
            // SEND REQUEST TO SERVER
            // =========================================

            try {

                const response =
                    await fetch(
                        "/register",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                name: name,

                                email: email,

                                phone: phone,

                                password:
                                    passwordValue
                            })
                        }
                    );


                // =========================================
                // READ SERVER RESPONSE
                // =========================================

                const responseText =
                    await response.text();


                console.log(
                    "Register HTTP status:",
                    response.status
                );

                console.log(
                    "Register server response:",
                    responseText
                );


                // =========================================
                // CONVERT RESPONSE TO JSON
                // =========================================

                let data = null;

                try {

                    data =
                        JSON.parse(
                            responseText
                        );

                } catch (jsonError) {

                    console.error(
                        "Register JSON parsing error:",
                        jsonError
                    );

                    console.error(
                        "Raw server response:",
                        responseText
                    );


                    /*
                     * This usually means Express returned
                     * an HTML error page instead of JSON.
                     */

                    showMessage(
                        "The server returned an unexpected response. Check the VS Code terminal for the actual error.",
                        "error"
                    );


                    enableRegisterButton();

                    return;
                }


                // =========================================
                // ACCOUNT ALREADY EXISTS
                // =========================================

                if (
                    response.status === 409
                ) {

                    showMessage(
                        data.message ||
                        "An account with this email already exists. Please login.",
                        "error"
                    );


                    enableRegisterButton();

                    return;
                }


                // =========================================
                // VALIDATION ERROR
                // =========================================

                if (
                    response.status === 400
                ) {

                    showMessage(
                        data.message ||
                        "Please check your registration details.",
                        "error"
                    );


                    enableRegisterButton();

                    return;
                }


                // =========================================
                // SERVER ERROR
                // =========================================

                if (
                    response.status >= 500
                ) {

                    console.error(
                        "Server error:",
                        data
                    );


                    showMessage(
                        data.message ||
                        "A server error occurred. Check the VS Code terminal.",
                        "error"
                    );


                    enableRegisterButton();

                    return;
                }


                // =========================================
                // OTHER HTTP ERROR
                // =========================================

                if (!response.ok) {

                    showMessage(
                        data.message ||
                        "Registration failed. Please try again.",
                        "error"
                    );


                    enableRegisterButton();

                    return;
                }


                // =========================================
                // REGISTRATION SUCCESSFUL
                // =========================================

                if (data.success) {

                    showMessage(
                        data.message ||
                        "Account created successfully.",
                        "success"
                    );


                    if (registerButton) {

                        registerButton.disabled =
                            true;

                        registerButton.textContent =
                            "Account Created";
                    }


                    // Clear password fields

                    if (password) {
                        password.value = "";
                    }

                    if (confirmPassword) {
                        confirmPassword.value = "";
                    }


                    // =========================================
                    // REDIRECT TO LOGIN
                    // =========================================

                    setTimeout(
                        function () {

                            window.location.href =
                                "login.html";

                        },
                        1500
                    );


                    return;
                }


                // =========================================
                // UNEXPECTED RESPONSE
                // =========================================

                showMessage(
                    data.message ||
                    "Registration could not be completed.",
                    "error"
                );


                enableRegisterButton();
            }


            // =========================================
            // NETWORK ERROR
            // =========================================

            catch (error) {

                console.error(
                    "Registration request failed:",
                    error
                );


                showMessage(
                    "Unable to connect to the HavenHub server. Make sure the server is running.",
                    "error"
                );


                enableRegisterButton();
            }
        }
    );
}


// =========================================
// ENABLE REGISTER BUTTON
// =========================================

function enableRegisterButton() {

    if (!registerButton) {
        return;
    }

    registerButton.disabled =
        false;

    registerButton.textContent =
        "Create Account";
}


// =========================================
// SHOW MESSAGE
// =========================================

function showMessage(text, type) {

    if (!message) {
        return;
    }

    message.textContent =
        text;

    message.className =
        "message " + type;
}


// =========================================
// CLEAR MESSAGE
// =========================================

function clearMessage() {

    if (!message) {
        return;
    }

    message.textContent =
        "";

    message.className =
        "message";
}