// ======================================================
// HAVENHUB PROFILE JAVASCRIPT
// ======================================================


document.addEventListener(
    "DOMContentLoaded",
    function () {


        // ==================================================
        // GET ELEMENTS
        // ==================================================

        const profileForm =
            document.getElementById(
                "profileForm"
            );


        const profileImage =
            document.getElementById(
                "profileImage"
            );


        const profileImageInput =
            document.getElementById(
                "profileImageInput"
            );


        const profileName =
            document.getElementById(
                "profileName"
            );


        const nameInput =
            document.getElementById(
                "name"
            );


        const emailInput =
            document.getElementById(
                "email"
            );


        const phoneInput =
            document.getElementById(
                "phone"
            );


        const locationInput =
            document.getElementById(
                "location"
            );


        const profileImageUrl =
            document.getElementById(
                "profileImageUrl"
            );


        const saveButton =
            document.getElementById(
                "saveBtn"
            );


        const saveButtonText =
            document.getElementById(
                "saveButtonText"
            );


        const message =
            document.getElementById(
                "message"
            );


        const logoutButton =
            document.getElementById(
                "logoutBtn"
            );


        const menuToggle =
            document.getElementById(
                "menuToggle"
            );


        const mobileNav =
            document.getElementById(
                "mobileNav"
            );



        // ==================================================
        // MOBILE MENU
        // ==================================================

        if (
            menuToggle &&
            mobileNav
        ) {

            menuToggle.addEventListener(
                "click",
                function () {

                    mobileNav.classList.toggle(
                        "open"
                    );

                }
            );

        }



        // ==================================================
        // MESSAGE HELPER
        // ==================================================

        function showMessage(
            text,
            type
        ) {

            message.textContent =
                text;

            message.className =
                "form-message";

            if (
                type === "success"
            ) {

                message.classList.add(
                    "success"
                );

            } else if (
                type === "error"
            ) {

                message.classList.add(
                    "error"
                );
            }
        }



        // ==================================================
        // LOAD USER PROFILE
        // ==================================================

        async function loadProfile() {

            try {

                const response =
                    await fetch(
                        "/api/profile",
                        {
                            method: "GET",

                            credentials:
                                "include",

                            headers: {
                                "Accept":
                                    "application/json"
                            }
                        }
                    );


                const data =
                    await response.json();


                // ==========================================
                // NOT LOGGED IN
                // ==========================================

                if (
                    response.status === 401
                ) {

                    window.location.href =
                        "/login.html";

                    return;
                }


                // ==========================================
                // ERROR
                // ==========================================

                if (
                    !response.ok ||
                    !data.success
                ) {

                    throw new Error(
                        data.message ||
                        "Failed to load profile."
                    );
                }


                const user =
                    data.user;


                // ==========================================
                // NAME
                // ==========================================

                profileName.textContent =
                    user.name ||
                    "HavenHub User";


                nameInput.value =
                    user.name || "";


                // ==========================================
                // EMAIL
                // ==========================================

                emailInput.value =
                    user.email || "";


                // ==========================================
                // PHONE
                // ==========================================

                phoneInput.value =
                    user.phone || "";


                // ==========================================
                // LOCATION
                // ==========================================

                locationInput.value =
                    user.location || "";


                // ==========================================
                // PROFILE IMAGE
                // ==========================================

                if (
                    user.profile_image
                ) {

                    profileImage.src =
                        user.profile_image;

                    profileImageUrl.value =
                        user.profile_image;

                } else {

                    profileImage.src =
                        "images/default-profile.png";

                    profileImageUrl.value =
                        "";
                }


                // ==========================================
                // IMAGE ERROR FALLBACK
                // ==========================================

                profileImage.onerror =
                    function () {

                        this.src =
                            "images/default-profile.png";
                    };


            } catch (error) {

                console.error(
                    "Profile loading error:",
                    error
                );


                showMessage(
                    error.message ||
                    "Unable to load your profile.",
                    "error"
                );
            }
        }



        // ==================================================
        // PROFILE PHOTO UPLOAD
        // ==================================================

        if (
            profileImageInput
        ) {

            profileImageInput.addEventListener(
                "change",
                async function () {

                    const file =
                        this.files[0];


                    // ======================================
                    // NO FILE
                    // ======================================

                    if (!file) {
                        return;
                    }


                    // ======================================
                    // ALLOWED FILE TYPES
                    // ======================================

                    const allowedTypes = [

                        "image/jpeg",

                        "image/png",

                        "image/webp",

                        "image/gif"

                    ];


                    if (
                        !allowedTypes.includes(
                            file.type
                        )
                    ) {

                        showMessage(
                            "Please select a JPG, PNG, WEBP or GIF image.",
                            "error"
                        );

                        this.value = "";

                        return;
                    }


                    // ======================================
                    // MAXIMUM FILE SIZE
                    // ======================================

                    const maxSize =
                        5 *
                        1024 *
                        1024;


                    if (
                        file.size > maxSize
                    ) {

                        showMessage(
                            "Your profile photo must be smaller than 5MB.",
                            "error"
                        );

                        this.value = "";

                        return;
                    }


                    // ======================================
                    // SHOW LOCAL PREVIEW
                    // ======================================

                    const previewUrl =
                        URL.createObjectURL(
                            file
                        );


                    profileImage.src =
                        previewUrl;


                    // ======================================
                    // CREATE FORM DATA
                    // ======================================

                    const formData =
                        new FormData();


                    formData.append(
                        "profileImage",
                        file
                    );


                    // ======================================
                    // SHOW UPLOADING MESSAGE
                    // ======================================

                    showMessage(
                        "Uploading profile photo...",
                        "success"
                    );


                    try {

                        // ==================================
                        // SEND IMAGE TO SERVER
                        // ==================================

                        const response =
                            await fetch(
                                "/api/profile/photo",
                                {
                                    method:
                                        "POST",

                                    body:
                                        formData,

                                    credentials:
                                        "include"
                                }
                            );


                        const data =
                            await response.json();


                        // ==================================
                        // HANDLE ERROR
                        // ==================================

                        if (
                            response.status === 401
                        ) {

                            window.location.href =
                                "/login.html";

                            return;
                        }


                        if (
                            !response.ok ||
                            !data.success
                        ) {

                            throw new Error(
                                data.message ||
                                "Photo upload failed."
                            );
                        }


                        // ==================================
                        // USE SERVER IMAGE URL
                        // ==================================

                        profileImage.src =
                            data.imageUrl;


                        profileImageUrl.value =
                            data.imageUrl;


                        // ==================================
                        // SUCCESS
                        // ==================================

                        showMessage(
                            "Profile photo updated successfully.",
                            "success"
                        );


                    } catch (error) {

                        console.error(
                            "Photo upload error:",
                            error
                        );


                        // Restore profile
                        // if upload failed
                        await loadProfile();


                        showMessage(
                            error.message ||
                            "Failed to upload profile photo.",
                            "error"
                        );

                    } finally {

                        // Allow selecting
                        // same image again
                        this.value = "";
                    }

                }
            );
        }



        // ==================================================
        // SAVE PROFILE INFORMATION
        // ==================================================

        profileForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();


                // ==========================================
                // GET FORM VALUES
                // ==========================================

                const name =
                    nameInput.value.trim();


                const phone =
                    phoneInput.value.trim();


                const location =
                    locationInput.value.trim();


                const currentImage =
                    profileImageUrl.value.trim();


                // ==========================================
                // VALIDATE NAME
                // ==========================================

                if (!name) {

                    showMessage(
                        "Please enter your name.",
                        "error"
                    );

                    nameInput.focus();

                    return;
                }


                if (
                    name.length < 2
                ) {

                    showMessage(
                        "Your name must contain at least 2 characters.",
                        "error"
                    );

                    nameInput.focus();

                    return;
                }


                // ==========================================
                // DISABLE BUTTON
                // ==========================================

                saveButton.disabled =
                    true;


                saveButtonText.textContent =
                    "Saving...";


                showMessage(
                    "",
                    ""
                );


                try {

                    // ======================================
                    // SEND PROFILE DATA
                    // ======================================

                    const response =
                        await fetch(
                            "/api/profile",
                            {
                                method:
                                    "PUT",

                                credentials:
                                    "include",

                                headers: {

                                    "Content-Type":
                                        "application/json",

                                    "Accept":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({

                                        name:
                                            name,

                                        phone:
                                            phone,

                                        location:
                                            location,

                                        profileImage:
                                            currentImage

                                    })
                            }
                        );


                    const data =
                        await response.json();


                    // ======================================
                    // NOT LOGGED IN
                    // ======================================

                    if (
                        response.status === 401
                    ) {

                        window.location.href =
                            "/login.html";

                        return;
                    }


                    // ======================================
                    // HANDLE ERROR
                    // ======================================

                    if (
                        !response.ok ||
                        !data.success
                    ) {

                        throw new Error(
                            data.message ||
                            "Failed to update profile."
                        );
                    }


                    // ======================================
                    // UPDATE NAME ON PAGE
                    // ======================================

                    profileName.textContent =
                        name;


                    // ======================================
                    // SUCCESS
                    // ======================================

                    showMessage(
                        "Your profile has been updated successfully.",
                        "success"
                    );


                } catch (error) {

                    console.error(
                        "Profile update error:",
                        error
                    );


                    showMessage(
                        error.message ||
                        "Failed to update your profile.",
                        "error"
                    );


                } finally {

                    saveButton.disabled =
                        false;

                    saveButtonText.textContent =
                        "Save Changes";
                }

            }
        );



        // ==================================================
        // LOGOUT
        // ==================================================

        logoutButton.addEventListener(
            "click",
            function () {

                window.location.href =
                    "/logout";

            }
        );



        // ==================================================
        // LOAD PROFILE WHEN PAGE OPENS
        // ==================================================

        loadProfile();

    }
);