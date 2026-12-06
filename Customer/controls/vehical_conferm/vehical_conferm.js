let dailyRateLKR = 0; // Default rate

document.addEventListener("DOMContentLoaded", async () => {
    // 1. Set minimum selectable date to today
    const today = new Date().toISOString().split("T")[0];
    const startDateInput = document.getElementById("startDate");
    const endDateInput = document.getElementById("endDate");
    startDateInput.min = today;
    endDateInput.min = today;

    // 2. Fetch selected vehicle number stored in localStorage from vehicle catalog
    const selectedVehicleNum = localStorage.getItem("selectedVehicleNumber");

    if (selectedVehicleNum) {
        try {
            const response = await fetch("../../../DB/vehicles.json");
            if (response.ok) {
                const data = await response.json();
                const vehicle = data.vehicles.find(v => v.vehicleNumber === selectedVehicleNum);

                if (vehicle) {
                    populateVehicleDetails(vehicle);
                } else {
                    alert("Vehicle specifications not found in database.");
                }
            }
        } catch (error) {
            console.error("Error loading vehicles.json:", error);
            alert("Could not load vehicle details.");
        }
    } else {
        alert("No vehicle selected. Redirecting to vehicle catalog.");
        window.location.href = "vehical.html";
    }

    // 3. Attach date listeners for live price recalculation
    startDateInput.addEventListener("change", () => {
        endDateInput.min = startDateInput.value;
        calculateTotalPrice();
    });
    endDateInput.addEventListener("change", calculateTotalPrice);
});

function populateVehicleDetails(vehicle) {
    dailyRateLKR = Number(vehicle.dailyRateLKR) || 0;
    const category = vehicle.category || "Sedan";
    const rangeText = vehicle.fuelRangeKm ? `${vehicle.fuelRangeKm} km` : (vehicle.range || "N/A");
    const locationText = vehicle.currentLocation || vehicle.location || "Colombo Main Hub";

    document.getElementById("vehicleNumber").value = vehicle.vehicleNumber;
    document.getElementById("brandModel").value = `${vehicle.brand} ${vehicle.model}`;
    document.getElementById("category").value = category;
    document.getElementById("fuelType").value = `${vehicle.fuelType} • ${rangeText}`;
    document.getElementById("seatingCapacity").value = `${vehicle.seatingCapacity} Riders`;
    document.getElementById("dailyRate").value = `LKR ${dailyRateLKR.toLocaleString()} / day`;

    document.getElementById("bannerTitle").textContent = `${vehicle.brand} ${vehicle.model} (${category})`;
    document.getElementById("bannerSubtitle").textContent = `Reg: ${vehicle.vehicleNumber} • ${vehicle.fuelType} • ${locationText}`;

    const bannerImg = document.querySelector(".vehicle-preview-banner img");
    if (bannerImg && vehicle.image) {
        bannerImg.src = vehicle.image;
        bannerImg.alt = `${vehicle.brand} ${vehicle.model}`;
    }

    calculateTotalPrice();
}

function calculateTotalPrice() {
    const startVal = document.getElementById("startDate").value;
    const endVal = document.getElementById("endDate").value;

    let days = 1;
    if (startVal && endVal) {
        const start = new Date(startVal);
        const end = new Date(endVal);
        const diffTime = end - start;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        days = diffDays > 0 ? diffDays : 1;
    }

    const total = days * dailyRateLKR;
    document.getElementById("rentalDurationText").textContent = `Total Estimated Rental (${days} ${days === 1 ? "Day" : "Days"})`;
    document.getElementById("totalPriceDisplay").textContent = `LKR ${total.toLocaleString()}`;
    return total;
}

// 4. Handle Booking Form Submission & Append Record to rentals.json structure
document.getElementById("confirmBookingForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const customerEmail = localStorage.getItem("loggedInUserEmail") || "senith@example.com";
    const vehicleNumber = document.getElementById("vehicleNumber").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const pickupLocation = document.getElementById("pickupLocation").value;
    const dropoffLocation = document.getElementById("dropoffLocation").value;
    const totalPriceLKR = calculateTotalPrice();

    if (new Date(endDate) < new Date(startDate)) {
        alert("Drop-off date cannot be earlier than the pickup date.");
        return;
    }

    const randomNum = Math.floor(902 + Math.random() * 98);
    const newRental = {
        rentalId: `RENT-${randomNum}`,
        customerEmail: customerEmail,
        vehicleNumber: vehicleNumber,
        startDate: startDate,
        endDate: endDate,
        pickupLocation: pickupLocation,
        dropoffLocation: dropoffLocation,
        totalPriceLKR: totalPriceLKR,
        status: "Active",
        bookedAt: new Date().toISOString()
    };

    try {
        let rentalsList = [];
        const response = await fetch("../../../DB/rentals.json");
        if (response.ok) {
            const dbData = await response.json();
            rentalsList = dbData.rentals || [];
        }

        const cachedRentals = JSON.parse(localStorage.getItem("mock_rentals_db")) || [];
        cachedRentals.forEach(item => {
            if (!rentalsList.some(r => r.rentalId === item.rentalId)) {
                rentalsList.push(item);
            }
        });

        rentalsList.push(newRental);
        localStorage.setItem("mock_rentals_db", JSON.stringify(rentalsList));

        console.log("Updated rentals.json payload:", JSON.stringify({ rentals: rentalsList }, null, 2));

        alert(`Booking Confirmed Successfully!\nRental ID: ${newRental.rentalId}\nVehicle: ${vehicleNumber}\nTotal: LKR ${totalPriceLKR.toLocaleString()}`);

        // Redirect to profile page to review active bookings
        window.location.href = "profile.html";

    } catch (error) {
        console.error("Error saving rental booking:", error);
        alert("Booking confirmed and saved locally!");
        window.location.href = "profile.html";
    }
});