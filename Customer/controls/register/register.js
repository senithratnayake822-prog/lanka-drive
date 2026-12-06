document.getElementById("registerForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    // 1. Gather form inputs matching your new HTML structure
    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const country = document.getElementById("country").value;
    const passportNumber = document.getElementById("passportNumber").value.trim();
    const countryCode = document.getElementById("countryCode").value;
    const rawPhone = document.getElementById("phoneNumber").value.trim();
    const phoneNumber = `${countryCode}${rawPhone}`;
    const idpNumber = document.getElementById("idpNumber").value.trim();
    const password = document.getElementById("password").value;
    const sex = document.getElementById("sex").value;

    try {
        // 2. Process file uploads into Base64 strings using FileReader API
        const facePhotoFile = document.getElementById("facePhoto").files[0];
        const nicPhotoFile = document.getElementById("nicPhoto").files[0];
        const licensePhotoFile = document.getElementById("licensePhoto").files[0];

        const facePhotoBase64 = facePhotoFile ? await convertFileToBase64(facePhotoFile) : "";
        const nicPhotoBase64 = nicPhotoFile ? await convertFileToBase64(nicPhotoFile) : "";
        const licensePhotoBase64 = licensePhotoFile ? await convertFileToBase64(licensePhotoFile) : "";

        // 3. Construct the customer object matching your DB/customers.json schema
        const newCustomer = {
            email: email,
            passwordHash: password, // In production, hash this properly
            fullName: fullName,
            sex: sex,
            country: country,
            phoneNumber: phoneNumber,
            identityCardNumber: passportNumber,
            identityCardPhoto: nicPhotoBase64,
            passportNumber: passportNumber,
            passportPhoto: nicPhotoBase64,
            drivingLicenseNumber: idpNumber,
            drivingLicensePhoto: licensePhotoBase64,
            facePhoto: facePhotoBase64,
            registeredAt: new Date().toISOString()
        };

        // 4. Save to session storage so the user is logged in automatically
        localStorage.setItem("loggedInUserEmail", email);
        
        // Save user registration details to local storage registry as a frontend mock database
        let existingCustomers = JSON.parse(localStorage.getItem("mock_customers_db")) || [];
        
        // Check if email already exists
        if (existingCustomers.some(c => c.email === email)) {
            alert("An account with this email already exists. Please sign in.");
            window.location.href = "sing-in.html";
            return;
        }

        existingCustomers.push(newCustomer);
        localStorage.setItem("mock_customers_db", JSON.stringify(existingCustomers));

        console.log("New Customer Object Generated for JSON Database:", newCustomer);

        alert(`Registration successful! Welcome to LankaDrive, ${fullName}.`);
        
        // Redirect to after-signin dashboard or home page
        window.location.href = "after-singIn/home.html";

    } catch (error) {
        console.error("Registration error:", error);
        alert("An error occurred while processing your files. Please try again.");
    }
});

// Helper function to convert uploaded File objects to Base64 strings
function convertFileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}