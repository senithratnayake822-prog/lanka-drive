document.addEventListener("DOMContentLoaded", async () => {
    const loggedInEmail = localStorage.getItem("loggedInUserEmail") || "senith@example.com";
    const container = document.getElementById("profile-card-container");
    if (!container) return;

    try {
        const [customerRes, rentalRes] = await Promise.all([
            fetch('../../../DB/customers.json'),
            fetch('../../../DB/rentals.json')
        ]);

        if (!customerRes.ok || !rentalRes.ok) throw new Error("Database load failed.");

        const customerData = await customerRes.json();
        const rentalData = await rentalRes.json();

        const currentUser = customerData.customers.find(
            c => c.email.toLowerCase() === loggedInEmail.toLowerCase()
        );

        if (!currentUser) return;

        const activeBookingsCount = rentalData.rentals.filter(
            r => r.customerEmail.toLowerCase() === loggedInEmail.toLowerCase() && r.status === "Active"
        ).length;

        container.innerHTML = `
            <div class="profile-card">
                <div class="profile-left">
                    <div class="profile-avatar">
                        <img src="${currentUser.identityCardPhoto || '../assets/images/home-page.jpeg'}" alt="${currentUser.fullName}">
                    </div>
                    <div class="profile-info">
                        <div class="profile-name-row">
                            <h2 class="user-name">${currentUser.fullName}</h2>
                        </div>
                        <p class="user-email">${currentUser.email}</p>
                    </div>
                </div>
                // <div class="profile-stats">
                //     <div class="stat-item">
                //         <span class="stat-label">ACTIVE BOOKINGS</span>
                //         <div class="stat-value">
                //             <span class="active-bookings">${activeBookingsCount}</span>
                //         </div>
                //     </div>
                // </div>
                <div class="profile-action">
                    <button type="button" class="btn-book" onclick="window.location.href='after-singIn/vehical.html'">
                        + Book Another Vehicle
                    </button>
                </div>
            </div>
        `;
    } catch (error) {
        console.error("Error loading profile card:", error);
    }
});