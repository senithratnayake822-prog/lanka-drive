document.addEventListener("DOMContentLoaded", async () => {
    const loggedInEmail = localStorage.getItem("loggedInUserEmail") || "senith@example.com";
    const container = document.getElementById("active-vehicles-container");
    if (!container) return;

    try {
        const [rentalRes, vehicleRes] = await Promise.all([
            fetch('../../../DB/rentals.json'),
            fetch('../../../DB/vehicles.json')
        ]);

        const rentalData = await rentalRes.json();
        const vehicleData = await vehicleRes.json();

        const activeRentals = rentalData.rentals.filter(
            r => r.customerEmail.toLowerCase() === loggedInEmail.toLowerCase() && r.status === "Active"
        );

        container.innerHTML = "";

        if (activeRentals.length === 0) {
            container.innerHTML = "<p>You have no currently active vehicle bookings.</p>";
            return;
        }

        activeRentals.forEach(rental => {
            const vehicle = vehicleData.vehicles.find(v => v.vehicleNumber === rental.vehicleNumber) || {};
            const card = document.createElement('div');
            const formattedPrice = `LKR ${Number(rental.totalPriceLKR ?? 0).toLocaleString()}`;

            card.innerHTML = `
                <div class="history-card">
                    <div class="vehicle-info">
                        <div class="vehicle-image">
                            <img src="${vehicle.image || '../../assets/images/home-page.jpeg'}" alt="${vehicle.brand} ${vehicle.model}">
                        </div>
                        <div class="vehicle-details">
                            <h3 class="vehicle-title">${vehicle.brand} ${vehicle.model} (${vehicle.vehicleNumber})</h3>
                            <div class="vehicle-tags">
                                <span class="tag transmission">${vehicle.fuelType}</span>
                                <span class="tag passengers">${vehicle.seatingCapacity} Seats</span>
                                <span class="tag certification">${vehicle.category || 'Sedan'}</span>
                            </div>
                        </div>
                    </div>
                    <div class="trip-details">
                        <div class="trip-point pickup">
                            <span class="trip-label">
                                <img src="../../assets/svg/profile_history_card/pickup.svg" alt="">
                                PICKUP
                            </span>
                            <p class="pickup-datetime">${rental.startDate}</p>
                            <p class="pickup-location">${rental.pickupLocation}</p>
                        </div>
                        <div class="trip-point dropoff">
                            <span class="trip-label">
                                <img src="../../assets/svg/profile_history_card/drop-of.svg" alt="">
                                DROP-OFF
                            </span>
                            <p class="dropoff-datetime">${rental.endDate}</p>
                            <p class="dropoff-location">${rental.dropoffLocation || rental.pickupLocation}</p>
                        </div>
                    </div>
                    <div class="card-footer">
                        <span class="spent-label">Total Spent</span>
                        <span class="total-spent">${formattedPrice}</span>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error("Error loading active vehicles:", error);
    }
});