
/* =====================================================
   HAVENHUB ADMIN DASHBOARD
   Frontend functionality
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    console.log("HavenHub Admin Dashboard initialized.");

    // DOM ELEMENTS
    const propertiesTableBody = document.getElementById(
        "propertiesTableBody"
    );

    const propertySearch = document.getElementById(
        "propertySearch"
    );

    const propertyStatusFilter = document.getElementById(
        "propertyStatusFilter"
    );

    const pendingBadge = document.getElementById(
        "pendingBadge"
    );

    const logoutButton = document.getElementById(
        "logoutButton"
    );

    const recentUsers = document.getElementById(
        "recentUsers"
    );


    // =================================================
    // HTML OUTPUT PROTECTION
    // =================================================

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );

    }


    // =================================================
    // API REQUEST HELPER
    // =================================================

    async function adminFetch(url, options = {}) {

        const response = await fetch(url, {
            ...options,
            credentials: "same-origin",
            headers: {
                ...(options.headers || {}),
                "Content-Type": "application/json"
            }
        });

        if (response.status === 401) {
            window.location.href = "/login.html";
            throw new Error("Please login again.");
        }

        if (response.status === 403) {
            window.location.href = "/index.html";
            throw new Error("Admin access required.");
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Request failed."
            );
        }

        return data;
    }


    // =================================================
    // PROPERTY SEARCH AND FILTER
    // =================================================

    function filterProperties() {

        if (!propertiesTableBody) return;

        const searchTerm = propertySearch
            ? propertySearch.value.toLowerCase().trim()
            : "";

        const selectedStatus = propertyStatusFilter
            ? propertyStatusFilter.value.toLowerCase()
            : "";

        const rows = propertiesTableBody.querySelectorAll("tr");

        rows.forEach(row => {

            const rowText = row.textContent.toLowerCase();

            const statusElement = row.querySelector(
                ".status-badge"
            );

            const rowStatus = statusElement
                ? Array.from(statusElement.classList)
                    .find(className => className.startsWith("status-"))
                    ?.replace("status-", "")
                : "";

            const matchesSearch = rowText.includes(searchTerm);

            const matchesStatus =
                !selectedStatus || rowStatus === selectedStatus;

            row.style.display =
                matchesSearch && matchesStatus ? "" : "none";

        });

    }


    if (propertySearch) {
        propertySearch.addEventListener(
            "input",
            filterProperties
        );
    }

    if (propertyStatusFilter) {
        propertyStatusFilter.addEventListener(
            "change",
            filterProperties
        );
    }


    // =================================================
    // UPDATE PENDING NOTIFICATION BADGE
    // =================================================

    function updatePendingBadge(count) {

        if (!pendingBadge) return;

        const pendingCount = Number(count);

        if (!Number.isFinite(pendingCount) || pendingCount < 0) {
            return;
        }

        pendingBadge.textContent = pendingCount;
    }


    // =================================================
    // DISPLAY DASHBOARD STATISTICS
    // =================================================

    function displayStats(stats) {

        const totalProperties = document.getElementById(
            "totalProperties"
        );

        const pendingProperties = document.getElementById(
            "pendingProperties"
        );

        const totalUsers = document.getElementById(
            "totalUsers"
        );

        const approvedProperties = document.getElementById(
            "approvedProperties"
        );

        if (totalProperties) {
            totalProperties.textContent =
                Number(stats.totalProperties || 0).toLocaleString();
        }

        if (pendingProperties) {
            pendingProperties.textContent =
                Number(stats.pendingProperties || 0).toLocaleString();
        }

        if (totalUsers) {
            totalUsers.textContent =
                Number(stats.totalUsers || 0).toLocaleString();
        }

        if (approvedProperties) {
            approvedProperties.textContent =
                Number(stats.approvedProperties || 0).toLocaleString();
        }

        updatePendingBadge(stats.pendingProperties || 0);

    }


    // =================================================
    // DISPLAY REGISTERED USERS
    // =================================================

    function displayUsers(users) {

        if (!Array.isArray(users)) {
            console.error("Invalid user data received.");
            return;
        }

        // Recent users section
        if (recentUsers) {

            if (users.length === 0) {

                recentUsers.innerHTML = `
                    <p class="empty-state">
                        No registered users found.
                    </p>
                `;

            } else {

                recentUsers.innerHTML = users
                    .slice(0, 5)
                    .map(user => {

                        const name = escapeHTML(
                            user.name || "Unnamed user"
                        );

                        const email = escapeHTML(
                            user.email || "No email"
                        );

                        const role = escapeHTML(
                            user.role || "user"
                        );

                        return `
                            <div class="recent-user">
                                <div>
                                    <strong>${name}</strong>
                                    <p>${email}</p>
                                </div>

                                <span>${role}</span>
                            </div>
                        `;

                    }).join("");

            }

        }

        // Optional users table, if present in admin.html
        const usersTableBody = document.getElementById(
            "usersTableBody"
        );

        if (usersTableBody) {

            if (users.length === 0) {

                usersTableBody.innerHTML = `
                    <tr>
                        <td colspan="6" class="empty-state">
                            No registered users found.
                        </td>
                    </tr>
                `;

            } else {

                usersTableBody.innerHTML = users.map(user => {

                    return `
                        <tr>
                            <td>${escapeHTML(user.id)}</td>
                            <td>${escapeHTML(user.name)}</td>
                            <td>${escapeHTML(user.email)}</td>
                            <td>${escapeHTML(user.phone || "Not provided")}</td>
                            <td>${escapeHTML(user.role || "user")}</td>
                            <td>${escapeHTML(
                                user.created_at
                                    ? new Date(user.created_at).toLocaleDateString()
                                    : "Not available"
                            )}</td>
                        </tr>
                    `;

                }).join("");

            }

        }

    }


    // =================================================
    // DISPLAY PROPERTY LISTINGS
    // =================================================

    function displayProperties(properties) {

        if (!propertiesTableBody) return;

        if (!Array.isArray(properties)) {
            console.error("Invalid property data received.");
            return;
        }

        if (properties.length === 0) {

            propertiesTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        No property listings found.
                    </td>
                </tr>
            `;

            updatePendingBadge(0);
            return;
        }

        let pendingCount = 0;

        propertiesTableBody.innerHTML = properties.map(property => {

            const status = String(
                property.status || "pending"
            ).toLowerCase();

            if (status === "pending") {
                pendingCount++;
            }

            const allowedStatuses = [
                "pending",
                "approved",
                "rejected"
            ];

            const safeStatus = allowedStatuses.includes(status)
                ? status
                : "pending";

            const title = escapeHTML(
                property.title || "Untitled property"
            );

            const owner = escapeHTML(
                property.owner_name || "Unknown"
            );

            const location = escapeHTML(
                property.location || "Not specified"
            );

            const price = Number(property.price);

            const formattedPrice = Number.isFinite(price)
                ? `KSh ${price.toLocaleString("en-KE")}`
                : "Not specified";

            let actionButtons = `
                <button
                    type="button"
                    class="view-property-button"
                    data-property-id="${escapeHTML(property.id)}"
                >
                    View
                </button>
            `;

            if (safeStatus === "pending") {

                actionButtons += `
                    <button
                        type="button"
                        class="approve-property-button"
                        data-property-id="${escapeHTML(property.id)}"
                    >
                        Approve
                    </button>

                    <button
                        type="button"
                        class="reject-property-button"
                        data-property-id="${escapeHTML(property.id)}"
                    >
                        Reject
                    </button>
                `;

            }

            return `
                <tr>
                    <td>${title}</td>
                    <td>${owner}</td>
                    <td>${location}</td>
                    <td>${formattedPrice}</td>
                    <td>
                        <span class="status-badge status-${safeStatus}">
                            ${safeStatus.charAt(0).toUpperCase() + safeStatus.slice(1)}
                        </span>
                    </td>
                    <td>${actionButtons}</td>
                </tr>
            `;

        }).join("");

        updatePendingBadge(pendingCount);

        filterProperties();

    }


    // =================================================
    // LOAD DASHBOARD STATISTICS
    // =================================================

    async function loadDashboardStats() {

        try {

            const data = await adminFetch(
                "/api/admin/stats"
            );

            displayStats(data.stats);

        } catch (error) {

            console.error(
                "Failed to load dashboard statistics:",
                error
            );

        }

    }


    // =================================================
    // LOAD ALL REGISTERED USERS
    // =================================================

    async function loadUsers() {

        try {

            const data = await adminFetch(
                "/api/admin/users"
            );

            displayUsers(data.users);

        } catch (error) {

            console.error(
                "Failed to load users:",
                error
            );

        }

    }


    // =================================================
    // LOAD ALL PROPERTY LISTINGS
    // =================================================

    async function loadProperties() {

        try {

            const data = await adminFetch(
                "/api/admin/properties"
            );

            displayProperties(data.properties);

        } catch (error) {

            console.error(
                "Failed to load properties:",
                error
            );

        }

    }


    // =================================================
    // APPROVE OR REJECT PROPERTY
    // =================================================

    if (propertiesTableBody) {

        propertiesTableBody.addEventListener(
            "click",
            async event => {

                const viewButton = event.target.closest(
                    ".view-property-button"
                );

                const approveButton = event.target.closest(
                    ".approve-property-button"
                );

                const rejectButton = event.target.closest(
                    ".reject-property-button"
                );

                if (viewButton) {

                    console.log(
                        "Selected property ID:",
                        viewButton.dataset.propertyId
                    );

                    return;
                }

                const actionButton =
                    approveButton || rejectButton;

                if (!actionButton) return;

                const propertyId =
                    actionButton.dataset.propertyId;

                if (!propertyId) return;

                const action = approveButton
                    ? "approve"
                    : "reject";

                const confirmed = window.confirm(
                    `Are you sure you want to ${action} this property?`
                );

                if (!confirmed) return;

                actionButton.disabled = true;

                try {

                    const data = await adminFetch(
                        `/api/admin/properties/${encodeURIComponent(propertyId)}/${action}`,
                        {
                            method: "PUT"
                        }
                    );

                    alert(data.message);

                    await Promise.all([
                        loadProperties(),
                        loadDashboardStats()
                    ]);

                } catch (error) {

                    console.error(
                        `Property ${action} error:`,
                        error
                    );

                    alert(error.message);

                    actionButton.disabled = false;

                }

            }
        );

    }


    // =================================================
    // LOGOUT
    // =================================================

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            async () => {

                const confirmed = window.confirm(
                    "Are you sure you want to log out?"
                );

                if (!confirmed) return;

                logoutButton.disabled = true;

                try {

                    const response = await fetch("/logout", {
                        method: "GET",
                        credentials: "same-origin"
                    });

                    if (!response.ok) {
                        throw new Error("Logout request failed.");
                    }

                    window.location.href = "/login.html";

                } catch (error) {

                    console.error("Admin logout error:", error);

                    alert(
                        "Unable to log out. Please try again."
                    );

                    logoutButton.disabled = false;

                }

            }
        );

    }


    // =================================================
    // INITIALIZE ADMIN DASHBOARD
    // =================================================

    async function initializeDashboard() {

        await Promise.all([
            loadDashboardStats(),
            loadUsers(),
            loadProperties()
        ]);

    }

    initializeDashboard();


    // =================================================
    // EXPOSE FUNCTIONS
    // =================================================

    window.HavenHubAdmin = {
        displayProperties,
        updatePendingBadge,
        loadDashboardStats,
        loadUsers,
        loadProperties
    };

});
