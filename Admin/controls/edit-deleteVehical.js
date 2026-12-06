let globalVehiclesList = [];
let foundVehicleIndex = -1;

document.addEventListener("DOMContentLoaded", async function () {
    try {
        globalVehiclesList = await loadVehiclesData();
    } catch (error) {
        console.error("Error loading vehicles dataset:", error);
    }

    const searchForm = document.getElementById("pkSearchForm");
    const editForm = document.getElementById("editDeleteVehicleForm");

    // Handle PK search on Enter or Search button click
    searchForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const searchKey = document.getElementById("searchVehicleNumber").value.trim().toLowerCase();
        
        // Find vehicle by primary key (vehicleNumber)
        foundVehicleIndex = globalVehiclesList.findIndex(
            v => v.vehicleNumber.toLowerCase() === searchKey
        );

        if (foundVehicleIndex === -1) {
            alert(`Vehicle with Registration Number "${document.getElementById("searchVehicleNumber").value}" was not found.`);
            editForm.style.display = "none";
            return;
        }

        const veh = globalVehiclesList[foundVehicleIndex];

        // Populate the rest of the form fields with existing data
        document.getElementById("vehicleNumber").value = veh.vehicleNumber || "";
        document.getElementById("chassisNumber").value = veh.chassisNumber || "";
        document.getElementById("brand").value = veh.brand || "";
        document.getElementById("model").value = veh.model || "";
        document.getElementById("category").value = veh.category || "Car";
        document.getElementById("seatingCapacity").value = veh.seatingCapacity || 4;
        document.getElementById("fuelType").value = veh.fuelType || "Petrol";
        document.getElementById("range").value = veh.range || "";
        document.getElementById("location").value = veh.location || "Colombo Main Hub";
        document.getElementById("dailyRateLKR").value = veh.dailyRateLKR || 0;
        
        document.getElementById("currentImagePreview").src = veh.image || "https://via.placeholder.com/120x80?text=No+Image";

        // Reveal the edit/delete form container
        editForm.style.display = "block";
    });

    // Handle Save Changes
    editForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        if (foundVehicleIndex === -1) return;

        const imageFile = document.getElementById("vehicleImage").files[0];
        let updatedImage = globalVehiclesList[foundVehicleIndex].image;

        if (imageFile) {
            updatedImage = await convertFileToBase64(imageFile);
        }

        // Update the object in memory array
        globalVehiclesList[foundVehicleIndex] = {
            vehicleNumber: document.getElementById("vehicleNumber").value, // Primary key remains unchanged
            chassisNumber: document.getElementById("chassisNumber").value.trim(),
            brand: document.getElementById("brand").value.trim(),
            model: document.getElementById("model").value.trim(),
            category: document.getElementById("category").value,
            seatingCapacity: parseInt(document.getElementById("seatingCapacity").value, 10),
            fuelType: document.getElementById("fuelType").value,
            range: document.getElementById("range").value.trim(),
            location: document.getElementById("location").value,
            status: globalVehiclesList[foundVehicleIndex].status || "Available",
            dailyRateLKR: parseFloat(document.getElementById("dailyRateLKR").value),
            image: updatedImage
        };

        // Save back to localStorage cache
        localStorage.setItem("mock_vehicles_db", JSON.stringify(globalVehiclesList));

        alert("Vehicle changes saved successfully!");
        window.location.href = "dashboard.html";
    });

    // Handle Delete Button
    document.getElementById("deleteBtn").addEventListener("click", function () {
        if (foundVehicleIndex === -1) return;

        const targetVehicle = globalVehiclesList[foundVehicleIndex];
        const confirmDelete = confirm(`Are you sure you want to delete vehicle PK: ${targetVehicle.vehicleNumber}?`);

        if (!confirmDelete) return;

        // Remove from array
        globalVehiclesList.splice(foundVehicleIndex, 1);

        // Save back to localStorage cache
        localStorage.setItem("mock_vehicles_db", JSON.stringify(globalVehiclesList));

        alert("Vehicle deleted successfully.");
        window.location.href = "dashboard.html";
    });
});

// Helper function to load vehicles list
async function loadVehiclesData() {
    let list = [];
    try {
        const response = await fetch("../../DB/vehicles.json");
        if (response.ok) {
            const data = await response.json();
            list = data.vehicles || [];
        }
    } catch (err) {
        console.warn("Could not fetch root vehicles.json directly.");
    }

    const cached = JSON.parse(localStorage.getItem("mock_vehicles_db"));
    if (cached && cached.length > 0) {
        return cached;
    }
    return list;
}

// Helper function to convert file to Base64
function convertFileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}