document.getElementById("addAdminForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const usernameInput = document.getElementById("newAdminUsername").value.trim();
    const passwordInput = document.getElementById("newAdminPassword").value;

    try {
        // Fetch existing admins from DB file simulation
        let adminsList = [];
        try {
            const response = await fetch("../../DB/admins.json");
            if (response.ok) {
                const data = await response.json();
                adminsList = data.admins || [];
            }
        } catch (err) {
            console.warn("Could not fetch root admins.json directly, checking local storage cache.");
        }

        // Merge with any admins stored in localStorage cache
        const cachedAdmins = JSON.parse(localStorage.getItem("mock_admins_db")) || [];
        cachedAdmins.forEach(adm => {
            if (!adminsList.some(item => item.name === adm.name)) {
                adminsList.push(adm);
            }
        });

        // Check if admin username already exists
        const existingAdmin = adminsList.find(admin => admin.name.toLowerCase() === usernameInput.toLowerCase());

        if (existingAdmin) {
            alert(`Admin username "${usernameInput}" already exists. Please choose a different username.`);
            return;
        }

        // Create new admin object
        const newAdmin = {
            name: usernameInput,
            password: passwordInput
        };

        adminsList.push(newAdmin);

        // Save back to localStorage cache (simulating database persistence)
        localStorage.setItem("mock_admins_db", JSON.stringify(adminsList));

        console.log("Updated admins.json payload structure:", JSON.stringify({ admins: adminsList }, null, 2));

        alert(`New admin "${usernameInput}" added successfully!`);
        
        // Redirect back to dashboard or sign-in page
        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Error adding admin:", error);
        alert("An error occurred while saving the new admin. Please try again.");
    }
});