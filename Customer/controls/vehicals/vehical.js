document.addEventListener("DOMContentLoaded", async () => {
    // Target the container where the cards will be injected in your vehical.html
    const container = document.getElementById("vehicle-container");
    if (!container) return;

    try {
        // Fetch from the root DB folder (relative to Customer/pages/after-singIn/vehical.html)
        const response = await fetch('../../../DB/vehicles.json');
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        const vehicles = data.vehicles;

        container.innerHTML = ""; // Clear loader or old content

        // Loop through each vehicle in vehicles.json
        vehicles.forEach(vehicle => {
            const cardWrapper = document.createElement('div');
            
            // Build the card using template literals with exact paths to SVGs
            cardWrapper.innerHTML = `
                <div class="vehical-card">
                    <div class="card-image">
                        <img src="${vehicle.image || '../../../assets/images/home-page.jpeg'}" alt="${vehicle.brand} ${vehicle.model}">
                    </div>

                    <div class="card-body">
                        <span class="category">${vehicle.category || 'Sedan'}</span>
                        <h3 class="title">${vehicle.brand} ${vehicle.model}</h3>

                        <div class="specs">
                            <span class="spec-badge">
                                <img src="../../assets/svg/vehical_card/profile.svg" alt="Seats">
                                <span class="riders">${vehicle.seatingCapacity} Seats</span>
                            </span>

                            <span class="spec-badge">
                                <img src="../../assets/svg/vehical_card/gear.svg" alt="Transmission">
                                <span class="transmission">${vehicle.fuelType}</span>
                            </span>

                            <span class="spec-badge">
                                <img src="../../assets/svg/vehical_card/fuel.svg" alt="Fuel Range">
                                <span class="fuel">${vehicle.fuelRangeKm} km</span>
                            </span>
                        </div>

                        <div class="price-box">
                            <span class="rate-label">Daily Rate</span>
                            <div class="rate-value">
                                <span class="price">LKR ${(vehicle.dailyRateLKR ?? 0).toLocaleString()}</span>
                                <span class="per-day">/ day</span>
                            </div>
                        </div>

                        <div class="card-actions">
                            <!-- Button is strictly for handling booking action using the vehicle number -->
                            <button type="button" class="btn-book" onclick="handleBooking('${vehicle.vehicleNumber}')">Book Now</button>
                        </div>
                    </div>
                </div>
            `;

            container.appendChild(cardWrapper);
        });

    } catch (error) {
        console.error("Failed to load vehicle data:", error);
        container.innerHTML = "<p>Unable to load vehicles at this time.</p>";
    }
});

// Booking action trigger function (does not pass raw data objects)
function handleBooking(vehicleNumber) {
    console.log(`Booking initiated for vehicle ID: ${vehicleNumber}`);
    
    // Optional: Save selected ID to localStorage for your booking checkout page
    localStorage.setItem("selectedVehicleNumber", vehicleNumber);
    
    // Redirect user to the booking confirmation page
    window.location.href = 'vehical_conferm.html';
}