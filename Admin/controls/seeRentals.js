let allRentals = [];

document.addEventListener("DOMContentLoaded", async function () {
    const tableBody = document.getElementById("rentalsTableBody");
    const searchInput = document.getElementById("rentalSearchInput");

    try {
        allRentals = await loadRentalsData();

        if (allRentals.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No rental history records found in database.</td></tr>`;
            return;
        }

        renderTable(allRentals);

        // Real-time search filter listener
        searchInput.addEventListener("input", function (e) {
            const query = e.target.value.toLowerCase().trim();
            const filtered = allRentals.filter(r => 
                (r.rentalId && r.rentalId.toLowerCase().includes(query)) ||
                (r.customerEmail && r.customerEmail.toLowerCase().includes(query)) ||
                (r.vehicleNumber && r.vehicleNumber.toLowerCase().includes(query))
            );
            renderTable(filtered);
        });

    } catch (error) {
        console.error("Error loading rentals:", error);
        tableBody.innerHTML = `<tr><td colspan="7" class="text-center" style="color: #dc2626;">Error loading rental history data.</td></tr>`;
    }
});

// Function to render table rows
function renderTable(rentalsList) {
    const tableBody = document.getElementById("rentalsTableBody");

    if (rentalsList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No matching rental records found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = "";

    rentalsList.forEach((rent) => {
        const row = document.createElement("tr");

        const statusLower = (rent.status || "active").toLowerCase();
        const statusClass = statusLower === "completed" ? "badge-completed" : "badge-active";
        const statusText = rent.status || "Active";

        row.innerHTML = `
            <td><strong>${rent.rentalId || rent.id || "N/A"}</strong></td>
            <td>${rent.customerEmail || "N/A"}</td>
            <td>${rent.vehicleNumber || "N/A"}</td>
            <td>${rent.startDate || rent.pickupDate || "N/A"}</td>
            <td>${rent.endDate || rent.dropoffDate || "N/A"}</td>
            <td>LKR ${(rent.totalPrice || rent.totalPriceLKR || 0).toLocaleString()}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
        `;

        tableBody.appendChild(row);
    });
}

// Helper function to fetch rentals.json or fallback to localStorage cache
async function loadRentalsData() {
    let list = [];
    try {
        const response = await fetch("../../DB/rentals.json");
        if (response.ok) {
            const data = await response.json();
            list = data.rentals || [];
        }
    } catch (err) {
        console.warn("Could not fetch root rentals.json directly.");
    }

    const cached = JSON.parse(localStorage.getItem("mock_rentals_db"));
    if (cached && cached.length > 0) {
        // Merge without duplicates based on rentalId/id
        cached.forEach(r => {
            const rId = r.rentalId || r.id;
            if (!list.some(item => (item.rentalId || item.id) === rId)) {
                list.push(r);
            }
        });
    }

    return list;
}