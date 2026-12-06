document.addEventListener("DOMContentLoaded", () => {
    const signInForm = document.getElementById("signInForm");
    if (!signInForm) return;

    signInForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("emailInput").value.trim().toLowerCase();
        const password = document.getElementById("passwordInput").value;

        try {
            const response = await fetch("../../DB/customers.json");
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            const user = data.customers.find(
                (c) =>
                    c.email.toLowerCase() === email &&
                    (c.password === password || c.passwordHash === password)
            );

            if (user) {
                localStorage.setItem("loggedInUserEmail", user.email);
                window.location.href = "after-singIn/profile.html";
            } else {
                alert("Username or password incorrect, try again.");
            }
        } catch (error) {
            console.error("Sign-in error:", error);
            alert("Unable to verify credentials at the moment. Please try again.");
        }
    });
});
