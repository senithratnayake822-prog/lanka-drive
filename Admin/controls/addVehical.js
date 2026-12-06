document.getElementById("addVehicleForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const vehicleNumber = document.getElementById("vehicleNumber").value.trim();
    const chassisNumber = document.getElementById("chassisNumber").value.trim();
    const brand = document.getElementById("brand").value.trim();
    const model = document.getElementById("model").value.trim();
    const category = document.getElementById("category").value;
    const seatingCapacity = parseInt(document.getElementById("seatingCapacity").value, 10);
    const fuelType = document.getElementById("fuelType").value;
    const range = document.getElementById("range").value.trim();
    const location = document.getElementById("location").value;
    const dailyRateLKR = parseFloat(document.getElementById("dailyRateLKR").value);
    
    const imageFile = document.getElementById("vehicleImage").files[0];

    try {
        // Convert vehicle photo into Base64 string via FileReader API
        let imageBase64 = "";
        if (imageFile) {
            imageBase64 = await convertFileToBase64(imageFile);
        }

        const newVehicle = {
            vehicleNumber: vehicleNumber,
            chassisNumber: chassisNumber,
            brand: brand,
            model: model,
            category: category,
            seatingCapacity: seatingCapacity,
            fuelType: fuelType,
            range: range,
            location: location,
            status: "Available",
            dailyRateLKR: dailyRateLKR,
            image: imageBase64
        };

        // Load existing fleet from local storage cache or DB file simulation
        let vehiclesList = [];
        try {
            const response = await fetch("../../DB/vehicles.json");
            if (response.ok) {
                const data = await response.json();
                vehiclesList = data.vehicles || [];
            }
        } catch (err) {
            console.warn("Could not fetch root vehicles.json, utilizing local storage cache.");
        }

        const cachedVehicles = JSON.parse(localStorage.getItem("mock_vehicles_db")) || [];
        cachedVehicles.forEach(v => {
            if (!vehiclesList.some(item => item.vehicleNumber === v.vehicleNumber)) {
                vehiclesList.push(v);
            }
        });

        // Check if vehicle registration number already exists
        if (vehiclesList.some(v => v.vehicleNumber.toLowerCase() === vehicleNumber.toLowerCase())) {
            alert(`Vehicle with registration number ${vehicleNumber} already exists.`);
            return;
        }

        vehiclesList.push(newVehicle);
        localStorage.setItem("mock_vehicles_db", JSON.stringify(vehiclesList));

        console.log("Updated vehicles.json payload structure:", JSON.stringify({ vehicles: vehiclesList }, null, 2));

        alert(`Vehicle ${brand} ${model} (${vehicleNumber}) added successfully!`);
        
        // Redirect to dashboard or catalog view
        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Error adding vehicle:", error);
        alert("An error occurred while saving the vehicle. Please try again.");
    }
});

// Helper function to convert uploaded File to Base64
function convertFileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}