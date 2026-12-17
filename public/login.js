// =========================================
// HAVENHUB LOGIN
// =========================================

const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const message = document.getElementById("message");


// =========================================
// SHOW / HIDE PASSWORD
// =========================================

togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        togglePassword.textContent = "🙈";

    } else {

        passwordInput.type = "password";
        togglePassword.textContent = "👁";

    }

});


// =========================================
// LOGIN FORM
// =========================================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email =
        document.getElementById("email").value.trim();

    const password =
        passwordInput.value;

    const rememberMe =
        document.getElementById("rememberMe").checked;


    // Clear previous message
    message.innerHTML = "";
    message.className = "message";


    // =========================================
    // BASIC VALIDATION
    // =========================================

    if (!email || !password) {

        message.textContent =
            "Please enter your email and password.";

        message.classList.add("error");

        return;
    }


    // =========================================
    // DISABLE LOGIN BUTTON
    // =========================================

    const loginButton =
        document.querySelector(".login-submit");

    loginButton.disabled = true;

    loginButton.textContent = "Logging in...";


    try {

        // =========================================
        // SEND LOGIN REQUEST
        // =========================================

        const response = await fetch("/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            // IMPORTANT:
            // Keep the Express session cookie
            // after successful login.
            credentials: "include",

            body: JSON.stringify({

                email: email,
                password: password,
                rememberMe: rememberMe

            })

        });


        const data = await response.json();


        // =========================================
        // ACCOUNT DOES NOT EXIST
        // =========================================

        if (response.status === 404) {

            message.classList.add("error");

            message.innerHTML = `
                <div>
                    <strong>Account not found.</strong>
                    <br>
                    You don't have a HavenHub account yet.
                    <br><br>

                    <a href="register.html"
                       class="register-login-link">
                        Create an account
                    </a>
                </div>
            `;

            return;
        }


        // =========================================
        // WRONG PASSWORD
        // =========================================

        if (response.status === 401) {

            message.textContent =
                "Incorrect email or password.";

            message.classList.add("error");

            return;
        }


        // =========================================
        // OTHER ERROR
        // =========================================

        if (!response.ok || !data.success) {

            throw new Error(
                data.message ||
                "Unable to login. Please try again."
            );

        }


        // =========================================
        // LOGIN SUCCESSFUL
        // =========================================

        message.textContent =
            "Login successful! Redirecting...";

        message.classList.add("success");


        // =========================================
// REDIRECT BASED ON USER ROLE
// =========================================

setTimeout(() => {

    if (data.user.role === "admin") {

        window.location.href = "/admin.html";

    } else {

        window.location.href = "/index.html";

    }

}, 1000);


    } catch (error) {

        console.error("Login error:", error);

        message.textContent =
            error.message ||
            "Something went wrong. Please try again.";

        message.classList.add("error");


    } finally {

        loginButton.disabled = false;

        loginButton.textContent = "Login";

    }

});

