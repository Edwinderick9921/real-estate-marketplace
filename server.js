// ======================================================
// HAVENHUB SERVER
// ======================================================


// ======================================================
// 1. LOAD ENVIRONMENT VARIABLES
// ======================================================

const dotenv = require("dotenv");

dotenv.config();

console.log("=================================");
console.log("HavenHub Environment");
console.log("=================================");
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT);
console.log(
    "DB_PASSWORD loaded:",
    !!process.env.DB_PASSWORD
);
console.log("=================================");


// ======================================================
// 2. IMPORT PACKAGES
// ======================================================

const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");
const bcrypt = require("bcrypt");
const session = require("express-session");
const crypto = require("crypto");
const multer = require("multer");
const fs = require("fs");


// ======================================================
// 3. DATABASE CONNECTION
// ======================================================

const db = require("./database");


// ======================================================
// 4. CREATE EXPRESS APP
// ======================================================

const app = express();

const PORT =
    process.env.PORT || 3000;


// ======================================================
// 5. MIDDLEWARE
// ======================================================

// Read JSON requests
app.use(
    express.json()
);

// Read form data
app.use(
    express.urlencoded({
        extended: true
    })
);


// ======================================================
// 6. SESSION CONFIGURATION
// ======================================================

app.use(
    session({
        secret:
            process.env.SESSION_SECRET ||
            "havenhub-secret",

        resave: false,

        saveUninitialized: false,

        cookie: {
            httpOnly: true,

            // false for localhost HTTP
            secure: false,

            // Session expires after 1 day
            maxAge:
                24 *
                60 *
                60 *
                1000
        }
    })
);


// ======================================================
// 7. PROFILE IMAGE UPLOAD CONFIGURATION
// ======================================================

const profileUploadDirectory =
    path.join(
        __dirname,
        "uploads",
        "profiles"
    );


// Create uploads/profiles automatically
fs.mkdirSync(
    profileUploadDirectory,
    {
        recursive: true
    }
);


// Multer storage configuration
const profileStorage =
    multer.diskStorage({

        destination: function (
            req,
            file,
            cb
        ) {
            cb(
                null,
                profileUploadDirectory
            );
        },

        filename: function (
            req,
            file,
            cb
        ) {

            const extension =
                path.extname(
                    file.originalname
                );

            const uniqueName =
                `profile-${Date.now()}-${crypto
                    .randomBytes(8)
                    .toString("hex")}${extension}`;

            cb(
                null,
                uniqueName
            );
        }
    });


// Multer upload configuration
const profileUpload =
    multer({

        storage:
            profileStorage,

        limits: {
            fileSize:
                5 *
                1024 *
                1024
        },

        fileFilter:
            function (
                req,
                file,
                cb
            ) {

                const allowedTypes = [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                    "image/gif"
                ];

                if (
                    allowedTypes.includes(
                        file.mimetype
                    )
                ) {

                    cb(
                        null,
                        true
                    );

                } else {

                    cb(
                        new Error(
                            "Only JPG, PNG, WEBP and GIF images are allowed."
                        )
                    );
                }
            }
    });


// ======================================================
// 8. SERVE HAVENHUB WEBSITE
// ======================================================
app.get("/admin.html", function (req, res) {

    if (!req.session.user) {
        return res.redirect("/login.html");
    }

    if (req.session.user.role !== "admin") {
        return res.redirect("/index.html");
    }

    res.sendFile(
        path.join(__dirname, "public", "admin.html")
    );

});
app.use(
    express.static(
        path.join(
            __dirname,
            "public"
        )
    )
);


// ======================================================
// 9. SERVE UPLOADED FILES
// ======================================================

app.use(
    "/uploads",
    express.static(
        path.join(
            __dirname,
            "uploads"
        )
    )
);


// ======================================================
// 10. GMAIL CONFIGURATION
// ======================================================

const transporter =
    nodemailer.createTransport({

        host:
            process.env.EMAIL_HOST ||
            "smtp.gmail.com",

        port:
            Number(
                process.env.EMAIL_PORT
            ) || 587,

        secure:
            process.env.EMAIL_SECURE ===
            "true",

        auth: {
            user:
                process.env.EMAIL_USER,

            pass:
                process.env.EMAIL_PASSWORD
        }
    });


// ======================================================
// 11. TEST GMAIL CONNECTION
// ======================================================

transporter.verify(
    function (error) {

        if (error) {

            console.error(
                "================================="
            );

            console.error(
                "Gmail connection failed:"
            );

            console.error(
                error.message
            );

            console.error(
                "================================="
            );

        } else {

            console.log(
                "Gmail server is ready."
            );
        }
    }
);


// ======================================================
// 12. SERVER HEALTH CHECK
// ======================================================

app.get(
    "/api/health",
    function (
        req,
        res
    ) {

        res.json({

            success: true,

            message:
                "HavenHub server is running."
        });
    }
);


// ======================================================
// 13. DATABASE TEST
// ======================================================

app.get(
    "/api/test",
    async function (
        req,
        res
    ) {

        try {

            const [rows] =
                await db.execute(
                    "SELECT DATABASE() AS database_name"
                );

            res.json({

                success: true,

                database:
                    rows[0].database_name,

                message:
                    "HavenHub database connection is working."
            });

        } catch (error) {

            console.error(
                "Database test failed:"
            );

            console.error(
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Database connection failed."
            });
        }
    }
);


// ======================================================
// 14. REGISTER USER
// ======================================================

app.post(
    "/register",
    async function (
        req,
        res
    ) {

        try {

            const {
                name,
                email,
                phone,
                password
            } = req.body;


            // Required fields
            if (
                !name ||
                !email ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Name, email and password are required."
                });
            }


            // Clean data
            const cleanName =
                name.trim();

            const cleanEmail =
                email
                    .trim()
                    .toLowerCase();

            const cleanPhone =
                phone
                    ? phone.trim()
                    : null;


            // Validate name
            if (
                cleanName.length < 2
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please enter a valid name."
                });
            }


            // Validate email
            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (
                !emailPattern.test(
                    cleanEmail
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please enter a valid email address."
                });
            }


            // Validate password
            if (
                password.length < 6
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Password must be at least 6 characters."
                });
            }


            // Check existing account
            const [existingUsers] =
                await db.execute(
                    `
                    SELECT id
                    FROM users
                    WHERE email = ?
                    LIMIT 1
                    `,
                    [
                        cleanEmail
                    ]
                );


            if (
                existingUsers.length > 0
            ) {

                return res.status(409).json({

                    success: false,

                    message:
                        "An account with this email already exists. Please login."
                });
            }


            // Hash password
            const hashedPassword =
                await bcrypt.hash(
                    password,
                    12
                );


            // Create user
            const [result] =
                await db.execute(
                    `
                    INSERT INTO users
                    (
                        name,
                        email,
                        phone,
                        password,
                        role
                    )
                    VALUES (?, ?, ?, ?, 'user')
                    `,
                    [
                        cleanName,
                        cleanEmail,
                        cleanPhone,
                        hashedPassword
                    ]
                );


            const userId =
                result.insertId;


            console.log(
                `New HavenHub user registered. ID: ${userId}`
            );


            return res.status(201).json({

                success: true,

                message:
                    "Account created successfully. You can now login.",

                userId:
                    userId
            });


        } catch (error) {

            console.error(
                "Registration error:"
            );

            console.error(
                error
            );


            if (
                error.code ===
                "ER_DUP_ENTRY"
            ) {

                return res.status(409).json({

                    success: false,

                    message:
                        "An account with this email already exists. Please login."
                });
            }


            return res.status(500).json({

                success: false,

                message:
                    "Something went wrong while creating your account."
            });
        }
    }
);


// ======================================================
// 15. LOGIN USER
// ======================================================

app.post(
    "/login",
    async function (
        req,
        res
    ) 
{
    try {

            const {
                email,
                password,
                rememberMe
            } = req.body;


            // Validate
            if (
                !email ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Email and password are required."
                });
            }


            // Clean email
            const cleanEmail =
                email
                    .trim()
                    .toLowerCase();


            // Find user
            const [users] =
                await db.execute(
                    `
                    SELECT
                        id,
                        name,
                        email,
                        phone,
                        password,
                        role
                    FROM users
                    WHERE email = ?
                    LIMIT 1
                    `,
                    [
                        cleanEmail
                    ]
                );


            // Account not found
            if (
                users.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Account not found. Please register."
                });
            }


            const user =
                users[0];


            // Check password
            const passwordMatch =
                await bcrypt.compare(
                    password,
                    user.password
                );


            if (
                !passwordMatch
            ) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Incorrect email or password."
                });
            }


            // Create session
            req.session.user = {

                id:
                    user.id,

                name:
                    user.name,

                email:
                    user.email,

                phone:
                    user.phone,

                role:
                    user.role
            };


            // Remember me
if (rememberMe === true) {
    req.session.cookie.maxAge =
        30 * 24 * 60 * 60 * 1000;
}

console.log(`User logged in: ${user.email}`);

// Save the session before responding
req.session.save((err) => {
    if (err) {
        console.error("Session save error:", err);

        return res.status(500).json({
            success: false,
            message: "Login successful, but session could not be saved."
        });
    }

    return res.status(200).json({
        success: true,
        message: "Login successful.",
        user: req.session.user
    });
});

} catch (error) {
    console.error("Login error:");
    console.error(error);

    return res.status(500).json({
        success: false,
        message: "Something went wrong while logging in."
    });
}
}
);
// ======================================================
// 16. FORGOT PASSWORD
// ======================================================

app.post(
    "/api/auth/forgot-password",
    async function (
        req,
        res
    ) {

        try {

            const {
                email
            } = req.body;


            if (!email) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Email address is required."
                });
            }


            const cleanEmail =
                email
                    .trim()
                    .toLowerCase();


            const [users] =
                await db.execute(
                    `
                    SELECT
                        id,
                        name,
                        email
                    FROM users
                    WHERE email = ?
                    LIMIT 1
                    `,
                    [
                        cleanEmail
                    ]
                );


            if (
                users.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "No account found with that email."
                });
            }


            const user =
                users[0];


            // Create reset token
            const resetToken =
                crypto
                    .randomBytes(32)
                    .toString("hex");


            // Token expires after 30 minutes
            const expiresAt =
                new Date(
                    Date.now() +
                    30 *
                    60 *
                    1000
                );


            // Save token
            await db.execute(
                `
                UPDATE users
                SET
                    reset_token = ?,
                    reset_token_expires = ?
                WHERE id = ?
                `,
                [
                    resetToken,
                    expiresAt,
                    user.id
                ]
            );


            // Reset link
            const resetLink =
                `http://localhost:${PORT}/reset-password.html?token=${resetToken}`;


            // Send email
            await transporter.sendMail({

                from:
                    `"HavenHub" <${process.env.EMAIL_USER}>`,

                to:
                    user.email,

                subject:
                    "HavenHub Password Reset",

                html: `
                    <div style="
                        font-family: Arial, sans-serif;
                        max-width: 600px;
                        margin: auto;
                        padding: 20px;
                    ">

                        <h2 style="color:#1d624f;">
                            HavenHub Password Reset
                        </h2>

                        <p>
                            Hello ${user.name},
                        </p>

                        <p>
                            We received a request to reset
                            your HavenHub password.
                        </p>

                        <p>
                            Click the button below to create
                            a new password:
                        </p>

                        <p>
                            <a
                                href="${resetLink}"
                                style="
                                    display:inline-block;
                                    padding:12px 20px;
                                    background:#1d624f;
                                    color:white;
                                    text-decoration:none;
                                    border-radius:6px;
                                "
                            >
                                Reset Password
                            </a>
                        </p>

                        <p>
                            This link will expire in
                            <strong>30 minutes</strong>.
                        </p>

                        <p>
                            If you did not request a password
                            reset, you can safely ignore this email.
                        </p>

                        <hr>

                        <p style="color:#777;">
                            HavenHub
                        </p>

                    </div>
                `
            });


            console.log(
                `Password reset email sent to: ${user.email}`
            );


            return res.status(200).json({

                success: true,

                message:
                    "Password reset link has been sent to your email."
            });


        } catch (error) {

            console.error(
                "Forgot password error:"
            );

            console.error(
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Something went wrong. Please try again."
            });
        }
    }
);


// ======================================================
// 17. RESET PASSWORD
// ======================================================

app.post(
    "/api/auth/reset-password",
    async function (
        req,
        res
    ) {

        try {

            const {
                token,
                password
            } = req.body;


            if (
                !token ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Reset token and new password are required."
                });
            }


            if (
                password.length < 6
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Password must be at least 6 characters."
                });
            }


            const [users] =
                await db.execute(
                    `
                    SELECT id
                    FROM users
                    WHERE reset_token = ?
                    AND reset_token_expires > NOW()
                    LIMIT 1
                    `,
                    [
                        token
                    ]
                );


            if (
                users.length === 0
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "This password reset link is invalid or has expired."
                });
            }


            const userId =
                users[0].id;


            const hashedPassword =
                await bcrypt.hash(
                    password,
                    12
                );


            await db.execute(
                `
                UPDATE users
                SET
                    password = ?,
                    reset_token = NULL,
                    reset_token_expires = NULL
                WHERE id = ?
                `,
                [
                    hashedPassword,
                    userId
                ]
            );


            console.log(
                `Password successfully reset for user ID: ${userId}`
            );


            return res.status(200).json({

                success: true,

                message:
                    "Password reset successfully. You can now login."
            });


        } catch (error) {

            console.error(
                "Reset password error:"
            );

            console.error(
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Something went wrong. Please try again."
            });
        }
    }
);


// ======================================================
// 18. LOGOUT
// ======================================================

app.get(
    "/logout",
    function (
        req,
        res
    ) {

        req.session.destroy(
            function (error) {

                if (error) {

                    console.error(
                        "Logout error:"
                    );

                    console.error(
                        error
                    );

                    return res.status(500).json({

                        success: false,

                        message:
                            "Could not log out. Please try again."
                    });
                }


                res.clearCookie(
                    "connect.sid"
                );


                res.redirect(
                    "/login.html"
                );
            }
        );
    }
);


// ======================================================
// 19. CURRENT LOGGED-IN USER
// ======================================================

app.get(
    "/api/me",
    function (
        req,
        res
    ) {

        if (
            !req.session.user
        ) {

            return res.json({

                success: true,

                loggedIn: false
            });
        }


        res.json({

            success: true,

            loggedIn: true,

            user:
                req.session.user
        });
    }
);

// ======================================================
// ADMIN AUTHENTICATION MIDDLEWARE
// ======================================================

function requireAdmin(req, res, next) {

    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required."
        });
    }

    next();
}


// ======================================================
// ADMIN DASHBOARD STATISTICS
// ======================================================

app.get(
    "/api/admin/stats",
    requireAdmin,
    async function (req, res) {

        try {

            const [propertyStats] = await db.execute(`
                SELECT
                    COUNT(*) AS totalProperties,
                    SUM(status = 'pending') AS pendingProperties,
                    SUM(status = 'approved') AS approvedProperties
                FROM properties
            `);

            const [userStats] = await db.execute(`
                SELECT COUNT(*) AS totalUsers
                FROM users
            `);

            res.json({
                success: true,
                stats: {
                    totalProperties:
                        Number(propertyStats[0].totalProperties || 0),

                    pendingProperties:
                        Number(propertyStats[0].pendingProperties || 0),

                    approvedProperties:
                        Number(propertyStats[0].approvedProperties || 0),

                    totalUsers:
                        Number(userStats[0].totalUsers || 0)
                }
            });

        } catch (error) {

            console.error("Admin statistics error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to load dashboard statistics."
            });
        }
    }
);


// ======================================================
// GET ALL REGISTERED USERS
// ======================================================

app.get(
    "/api/admin/users",
    requireAdmin,
    async function (req, res) {

        try {

            const [users] = await db.execute(`
                SELECT
                    id,
                    name,
                    email,
                    phone,
                    role,
                    location,
                    profile_image,
                    created_at
                FROM users
                ORDER BY created_at DESC
            `);

            res.json({
                success: true,
                users: users
            });

        } catch (error) {

            console.error("Admin users error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to load users."
            });
        }
    }
);


// ======================================================
// GET ALL PROPERTY LISTINGS FOR ADMIN
// ======================================================

app.get(
    "/api/admin/properties",
    requireAdmin,
    async function (req, res) {

        try {

            const [properties] = await db.execute(`
                SELECT
                    properties.id,
                    properties.user_id,
                    properties.title,
                    properties.type,
                    properties.location,
                    properties.price,
                    properties.description,
                    properties.status,
                    properties.created_at,
                    users.name AS owner_name,
                    users.email AS owner_email,
                    users.phone AS owner_phone
                FROM properties
                LEFT JOIN users
                    ON properties.user_id = users.id
                ORDER BY properties.created_at DESC
            `);

            res.json({
                success: true,
                properties: properties
            });

        } catch (error) {

            console.error("Admin properties error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to load properties."
            });
        }
    }
);


// ======================================================
// APPROVE PROPERTY
// ======================================================

app.put(
    "/api/admin/properties/:id/approve",
    requireAdmin,
    async function (req, res) {

        try {

            const propertyId = req.params.id;

            const [result] = await db.execute(`
                UPDATE properties
                SET status = 'approved'
                WHERE id = ?
                AND status = 'pending'
            `, [propertyId]);

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Pending property not found."
                });
            }

            res.json({
                success: true,
                message: "Property approved successfully."
            });

        } catch (error) {

            console.error("Property approval error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to approve property."
            });
        }
    }
);


// ======================================================
// REJECT PROPERTY
// ======================================================

app.put(
    "/api/admin/properties/:id/reject",
    requireAdmin,
    async function (req, res) {

        try {

            const propertyId = req.params.id;

            const [result] = await db.execute(`
                UPDATE properties
                SET status = 'rejected'
                WHERE id = ?
                AND status = 'pending'
            `, [propertyId]);

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Pending property not found."
                });
            }

            res.json({
                success: true,
                message: "Property rejected successfully."
            });

        } catch (error) {

            console.error("Property rejection error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to reject property."
            });
        }
    }
);

// ======================================================
// 20. GET USER PROFILE
// ======================================================

app.get(
    "/api/profile",
    async function (
        req,
        res
    ) {

        try {

            // Check login
            if (
                !req.session.user
            ) {

                return res.status(401).json({

                    success: false,

                    message:
                        "You must be logged in."
                });
            }


            const userId =
                req.session.user.id;


            // Get profile
            const [users] =
                await db.execute(
                    `
                    SELECT
                        id,
                        name,
                        email,
                        phone,
                        role,
                        location,
                        profile_image,
                        created_at
                    FROM users
                    WHERE id = ?
                    LIMIT 1
                    `,
                    [
                        userId
                    ]
                );


            // User not found
            if (
                users.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "User profile not found."
                });
            }


            // Return profile
            return res.status(200).json({

                success: true,

                user:
                    users[0]
            });


        } catch (error) {

            console.error(
                "Get profile error:"
            );

            console.error(
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Failed to load profile."
            });
        }
    }
);


// ======================================================
// 21. UPLOAD PROFILE PHOTO
// ======================================================

app.post(
    "/api/profile/photo",

    profileUpload.single(
        "profileImage"
    ),

    async function (
        req,
        res
    ) {

        try {

            // Check login
            if (
                !req.session.user
            ) {

                return res.status(401).json({

                    success: false,

                    message:
                        "You must be logged in."
                });
            }


            // Check file
            if (
                !req.file
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please select a profile photo."
                });
            }


            const userId =
                req.session.user.id;


            // Image URL
            const imageUrl =
                `/uploads/profiles/${req.file.filename}`;


            // Save image path
            await db.execute(
                `
                UPDATE users
                SET profile_image = ?
                WHERE id = ?
                `,
                [
                    imageUrl,
                    userId
                ]
            );


            return res.status(200).json({

                success: true,

                message:
                    "Profile photo uploaded successfully.",

                imageUrl:
                    imageUrl
            });


        } catch (error) {

            console.error(
                "Profile photo upload error:"
            );

            console.error(
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Failed to upload profile photo."
            });
        }
    }
);


// ======================================================
// 22. UPDATE USER PROFILE
// ======================================================

app.put(
    "/api/profile",
    async function (
        req,
        res
    ) {

        try {

            // Check login
            if (
                !req.session.user
            ) {

                return res.status(401).json({

                    success: false,

                    message:
                        "You must be logged in."
                });
            }


            const userId =
                req.session.user.id;


            // Get form data
            const {
                name,
                phone,
                location,
                profileImage
            } = req.body;


            // Validate name
            if (
                !name ||
                !name.trim()
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Name is required."
                });
            }


            // Clean data
            const cleanName =
                name.trim();

            const cleanPhone =
                phone
                    ? phone.trim()
                    : null;

            const cleanLocation =
                location
                    ? location.trim()
                    : null;

            const cleanProfileImage =
                profileImage
                    ? profileImage.trim()
                    : null;


            // Update database
            await db.execute(
                `
                UPDATE users
                SET
                    name = ?,
                    phone = ?,
                    location = ?,
                    profile_image = ?
                WHERE id = ?
                `,
                [
                    cleanName,
                    cleanPhone,
                    cleanLocation,
                    cleanProfileImage,
                    userId
                ]
            );


            // Update session
            req.session.user.name =
                cleanName;

            req.session.user.phone =
                cleanPhone;


            return res.status(200).json({

                success: true,

                message:
                    "Profile updated successfully."
            });


        } catch (error) {

            console.error(
                "Update profile error:"
            );

            console.error(
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Failed to update profile."
            });
        }
    }
);


// ======================================================
// 23. SEND PROPERTY / BNB ENQUIRY
// ======================================================

app.post(
    "/send-enquiry",
    async function (
        req,
        res
    ) {

        const {
            name,
            email,
            phone,
            checkin,
            checkout,
            message,
            listing,
            location,
            propertyId
        } = req.body;


        if (
            !name ||
            !email ||
            !message ||
            !propertyId
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Name, email, message and property ID are required."
            });
        }


        try {

            const [properties] =
                await db.execute(
                    `
                    SELECT id
                    FROM properties
                    WHERE id = ?
                    AND status = 'approved'
                    `,
                    [
                        propertyId
                    ]
                );


            if (
                properties.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Property not found."
                });
            }


            const userId =
                req.session.user
                    ? req.session.user.id
                    : null;


            await db.execute(
                `
                INSERT INTO enquiries
                (
                    property_id,
                    user_id,
                    name,
                    email,
                    phone,
                    checkin,
                    checkout,
                    message
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `,
                [
                    propertyId,
                    userId,
                    name.trim(),
                    email.trim().toLowerCase(),
                    phone
                        ? phone.trim()
                        : null,
                    checkin || null,
                    checkout || null,
                    message.trim()
                ]
            );


            const mailOptions = {

                from:
                    `"HavenHub" <${process.env.EMAIL_USER}>`,

                to:
                    process.env.HOST_EMAIL,

                replyTo:
                    email,

                subject:
                    `New HavenHub Enquiry - ${listing || "Property"}`,

                text: `
NEW HAVENHUB ENQUIRY

====================

PROPERTY

Property ID: ${propertyId}
Listing: ${listing || "Not provided"}
Location: ${location || "Not provided"}

CUSTOMER

Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}

BOOKING

Check-in: ${checkin || "Not provided"}
Check-out: ${checkout || "Not provided"}

MESSAGE

${message}

====================

Sent from HavenHub.
                `,

                html: `
<div style="
    font-family: Arial, sans-serif;
    max-width: 650px;
    margin: auto;
    padding: 20px;
">

    <h2 style="color:#1d624f;">
        New HavenHub Enquiry
    </h2>

    <hr>

    <h3>Property</h3>

    <p>
        <strong>Property ID:</strong>
        ${propertyId}
    </p>

    <p>
        <strong>Listing:</strong>
        ${listing || "Not provided"}
    </p>

    <p>
        <strong>Location:</strong>
        ${location || "Not provided"}
    </p>

    <h3>Customer Details</h3>

    <p>
        <strong>Name:</strong>
        ${name}
    </p>

    <p>
        <strong>Email:</strong>
        ${email}
    </p>

    <p>
        <strong>Phone:</strong>
        ${phone || "Not provided"}
    </p>

    <h3>Booking Details</h3>

    <p>
        <strong>Check-in:</strong>
        ${checkin || "Not provided"}
    </p>

    <p>
        <strong>Check-out:</strong>
        ${checkout || "Not provided"}
    </p>

    <h3>Message</h3>

    <div style="
        background:#f5f5f5;
        padding:15px;
        border-radius:8px;
    ">
        ${message}
    </div>

</div>
                `
            };


            await transporter.sendMail(
                mailOptions
            );


            console.log(
                `Enquiry received from ${name}`
            );


            res.json({

                success: true,

                message:
                    "Enquiry sent successfully."
            });


        } catch (error) {

            console.error(
                "Error processing enquiry:"
            );

            console.error(
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Failed to send enquiry."
            });
        }
    }
);


// ======================================================
// 24. GENERAL CONTACT FORM
// ======================================================

app.post(
    "/send-contact",
    async function (
        req,
        res
    ) {

        const {
            name,
            email,
            phone,
            subject,
            message
        } = req.body;


        if (
            !name ||
            !email ||
            !subject ||
            !message
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please fill in all required fields."
            });
        }


        try {

            await db.execute(
                `
                INSERT INTO contact_messages
                (
                    name,
                    email,
                    phone,
                    subject,
                    message
                )
                VALUES (?, ?, ?, ?, ?)
                `,
                [
                    name.trim(),
                    email.trim().toLowerCase(),
                    phone
                        ? phone.trim()
                        : null,
                    subject.trim(),
                    message.trim()
                ]
            );


            const mailOptions = {

                from:
                    `"HavenHub Contact Form" <${process.env.EMAIL_USER}>`,

                to:
                    process.env.HOST_EMAIL,

                replyTo:
                    email,

                subject:
                    `HavenHub Contact - ${subject}`,

                text: `
NEW HAVENHUB CONTACT MESSAGE

============================

Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}

Subject:
${subject}

MESSAGE:

${message}

============================

Sent from HavenHub Contact Form.
                `,

                html: `
<div style="
    font-family: Arial, sans-serif;
    max-width: 650px;
    margin: auto;
    padding: 20px;
">

    <h2 style="color:#1d624f;">
        New HavenHub Contact Message
    </h2>

    <hr>

    <p>
        <strong>Name:</strong>
        ${name}
    </p>

    <p>
        <strong>Email:</strong>
        ${email}
    </p>

    <p>
        <strong>Phone:</strong>
        ${phone || "Not provided"}
    </p>

    <p>
        <strong>Subject:</strong>
        ${subject}
    </p>

    <h3>Message</h3>

    <div style="
        background:#f5f5f5;
        padding:15px;
        border-radius:8px;
    ">
        ${message}
    </div>

</div>
                `
            };


            await transporter.sendMail(
                mailOptions
            );


            console.log(
                `Contact message received from ${name}`
            );


            res.json({

                success: true,

                message:
                    "Your message has been sent successfully."
            });


        } catch (error) {

            console.error(
                "Error processing contact message:"
            );

            console.error(
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Failed to send your message."
            });
        }
    }
);


// ======================================================
// 25. LIST PROPERTY
// ======================================================

app.post(
    "/list-property",
    async function (
        req,
        res
    ) {

        const {
            propertyType,
            title,
            location,
            price,
            description,
            bedrooms,
            bathrooms,
            amenities,
            ownerName,
            ownerEmail,
            ownerPhone,
            additionalInfo
        } = req.body;


        // Check login
        if (
            !req.session.user
        ) {

            return res.status(401).json({

                success: false,

                message:
                    "You must be logged in to list a property."
            });
        }


        // Validate required fields
        if (
            !propertyType ||
            !title ||
            !location ||
            !price ||
            !description ||
            !ownerName ||
            !ownerEmail ||
            !ownerPhone
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please fill in all required fields."
            });
        }


        try {

            const userId =
                req.session.user.id;


            const type =
                propertyType
                    .trim()
                    .toLowerCase();


            let databaseType;


            if (
                type === "bnb"
            ) {

                databaseType =
                    "bnb";

            } else if (
                type === "property"
            ) {

                databaseType =
                    "property";

            } else if (
                type === "land"
            ) {

                databaseType =
                    "land";

            } else {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid property type."
                });
            }


            // Validate price
            const propertyPrice =
                Number(price);


            if (
                !Number.isFinite(
                    propertyPrice
                ) ||
                propertyPrice <= 0
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please enter a valid property price."
                });
            }


            // Validate email
            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (
                !emailPattern.test(
                    ownerEmail
                        .trim()
                        .toLowerCase()
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please enter a valid owner email address."
                });
            }


            // Check user exists
            const [users] =
                await db.execute(
                    `
                    SELECT id
                    FROM users
                    WHERE id = ?
                    LIMIT 1
                    `,
                    [
                        userId
                    ]
                );


            if (
                users.length === 0
            ) {

                req.session.destroy(
                    function () {}
                );


                return res.status(401).json({

                    success: false,

                    message:
                        "Your account could not be found. Please login again."
                });
            }


            // Save property
            const [result] =
                await db.execute(
                    `
                    INSERT INTO properties
                    (
                        user_id,
                        title,
                        type,
                        location,
                        price,
                        description,
                        bedrooms,
                        bathrooms,
                        amenities,
                        additional_info,
                        status
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
                    `,
                    [
                        userId,
                        title.trim(),
                        databaseType,
                        location.trim(),
                        propertyPrice,
                        description.trim(),
                        Number(bedrooms) || 0,
                        Number(bathrooms) || 0,
                        amenities
                            ? amenities.trim()
                            : "",
                        additionalInfo
                            ? additionalInfo.trim()
                            : ""
                    ]
                );


            const propertyId =
                result.insertId;


            console.log(
                `Property saved to MySQL. ID: ${propertyId}`
            );


            // Email admin
            const mailOptions = {

                from:
                    `"HavenHub Listings" <${process.env.EMAIL_USER}>`,

                to:
                    process.env.HOST_EMAIL,

                replyTo:
                    ownerEmail,

                subject:
                    `New Property Listing - ${title}`,

                text: `
NEW HAVENHUB PROPERTY LISTING

=============================

PROPERTY ID:
${propertyId}

Listing Type:
${propertyType}

Title:
${title}

Location:
${location}

Price:
${propertyPrice}

Description:
${description}

Bedrooms:
${bedrooms || "Not provided"}

Bathrooms:
${bathrooms || "Not provided"}

Amenities:
${amenities || "Not provided"}

OWNER / AGENT

Name:
${ownerName}

Email:
${ownerEmail}

Phone:
${ownerPhone}

ADDITIONAL INFORMATION

${additionalInfo || "None"}

STATUS

Pending admin approval.

=============================

Submitted through HavenHub.
                `,

                html: `
<div style="
    font-family: Arial, sans-serif;
    max-width: 700px;
    margin: auto;
    padding: 20px;
">

    <h2 style="color:#1d624f;">
        New HavenHub Property Listing
    </h2>

    <hr>

    <h3>Property Information</h3>

    <p>
        <strong>Property ID:</strong>
        ${propertyId}
    </p>

    <p>
        <strong>Listing Type:</strong>
        ${propertyType}
    </p>

    <p>
        <strong>Title:</strong>
        ${title}
    </p>

    <p>
        <strong>Location:</strong>
        ${location}
    </p>

    <p>
        <strong>Price:</strong>
        ${propertyPrice}
    </p>

    <p>
        <strong>Bedrooms:</strong>
        ${bedrooms || "Not provided"}
    </p>

    <p>
        <strong>Bathrooms:</strong>
        ${bathrooms || "Not provided"}
    </p>

    <p>
        <strong>Amenities:</strong>
        ${amenities || "Not provided"}
    </p>

    <h3>Description</h3>

    <div style="
        background:#f5f5f5;
        padding:15px;
        border-radius:8px;
        line-height:1.6;
    ">
        ${description}
    </div>

    <h3>Owner / Agent</h3>

    <p>
        <strong>Name:</strong>
        ${ownerName}
    </p>

    <p>
        <strong>Email:</strong>
        ${ownerEmail}
    </p>

    <p>
        <strong>Phone:</strong>
        ${ownerPhone}
    </p>

    <h3>Additional Information</h3>

    <p>
        ${additionalInfo || "None provided"}
    </p>

    <h3>Status</h3>

    <p>
        Pending admin approval.
    </p>

    <hr>

    <p style="color:#777;">
        This property listing was submitted
        through the HavenHub website.
    </p>

</div>
                `
            };


            await transporter.sendMail(
                mailOptions
            );


            res.status(201).json({

                success: true,

                message:
                    "Property submitted successfully and is pending approval.",

                propertyId:
                    propertyId
            });


        } catch (error) {

            console.error(
                "Error submitting property:"
            );

            console.error(
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Failed to submit property."
            });
        }
    }
);


// ======================================================
// 26. GET ALL APPROVED PROPERTIES
// ======================================================

app.get(
    "/api/properties",
    async function (
        req,
        res
    ) {

        try {

            const [properties] =
                await db.execute(
                    `
                    SELECT
                        id,
                        title,
                        type,
                        location,
                        price,
                        description,
                        bedrooms,
                        bathrooms,
                        amenities,
                        additional_info,
                        status,
                        created_at
                    FROM properties
                    WHERE status = 'approved'
                    ORDER BY created_at DESC
                    `
                );


            res.json({

                success: true,

                properties:
                    properties
            });


        } catch (error) {

            console.error(
                "Error loading properties:"
            );

            console.error(
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Failed to load properties."
            });
        }
    }
);


// ======================================================
// 27. GET SINGLE APPROVED PROPERTY
// ======================================================

app.get(
    "/api/properties/:id",
    async function (
        req,
        res
    ) {

        const propertyId =
            req.params.id;


        try {

            const [properties] =
                await db.execute(
                    `
                    SELECT
                        id,
                        title,
                        type,
                        location,
                        price,
                        description,
                        bedrooms,
                        bathrooms,
                        amenities,
                        additional_info,
                        status,
                        created_at
                    FROM properties
                    WHERE id = ?
                    AND status = 'approved'
                    LIMIT 1
                    `,
                    [
                        propertyId
                    ]
                );


            if (
                properties.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Property not found."
                });
            }


            res.json({

                success: true,

                property:
                    properties[0]
            });


        } catch (error) {

            console.error(
                "Error loading property:"
            );

            console.error(
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Failed to load property."
            });
        }
    }
);


// ======================================================
// 28. HOME PAGE
// ======================================================

app.get(
    "/",
    function (
        req,
        res
    ) {

        res.sendFile(
            path.join(
                __dirname,
                "public",
                "index.html"
            )
        );
    }
);


// ======================================================
// 29. API 404 HANDLER
// ======================================================

app.use(
    "/api",
    function (
        req,
        res
    ) {

        res.status(404).json({

            success: false,

            message:
                "API endpoint not found."
        });
    }
);


// ======================================================
// 30. START SERVER
// ======================================================

app.listen(
    PORT,
    function () {

        console.log("");

        console.log(
            "===================================="
        );

        console.log(
            "       HAVENHUB SERVER STARTED"
        );

        console.log(
            "===================================="
        );

        console.log(
            `Website: http://localhost:${PORT}`
        );

        console.log(
            `API Test: http://localhost:${PORT}/api/test`
        );

        console.log(
            `Health: http://localhost:${PORT}/api/health`
        );

        console.log(
            `Login: http://localhost:${PORT}/login.html`
        );

        console.log(
            `Register: http://localhost:${PORT}/register.html`
        );

        console.log(
            `Profile API: http://localhost:${PORT}/api/profile`
        );

        console.log(
            `Profile uploads: http://localhost:${PORT}/uploads/profiles/`
        );

        console.log(
            "===================================="
        );

        console.log("");
    }
 
);
