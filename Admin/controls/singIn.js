document.getElementById("adminSignInForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const usernameInput = document.getElementById("usernameInput").value.trim();
    const passwordInput = document.getElementById("passwordInput").value;

    try {
        // Fetch admins from root DB folder (adjust relative path based on where this script is hosted)
        const response = await fetch("../DB/admins.json");
        
        if (!response.ok) {
            throw new Error("Could not load admin database.");
        }

        const data = await response.json();
        const adminsList = data.admins || [];

        // Check if username and password match any record in admins.json
        const matchedAdmin = adminsList.find(
            admin => admin.name === usernameInput && admin.password === passwordInput
        );

        if (!matchedAdmin) {
            alert("Username or password incorrect. Try again.");
            return;
        }

        // Successful Admin Login: Save session state
        localStorage.setItem("loggedInAdmin", matchedAdmin.name);

        alert(`Welcome back, Admin ${matchedAdmin.name}!`);

        // Redirect to admin dashboard (update filename as needed)
        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Admin sign-in error:", error);
        alert("Username or password incorrect. Try again.");
    }
});