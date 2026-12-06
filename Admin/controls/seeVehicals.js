let allVehicles = [];

document.addEventListener("DOMContentLoaded", async function () {
    const tableBody = document.getElementById("vehiclesTableBody");
    const searchInput = document.getElementById("vehicleSearchInput");

    try {
        allVehicles = await loadVehiclesData();

        if (allVehicles.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No vehicle records found in database.</td></tr>`;
            return;
        }

        renderTable(allVehicles);

        // Real-time search filter listener
        searchInput.addEventListener("input", function (e) {
            const query = e.target.value.toLowerCase().trim();
            const filtered = allVehicles.filter(v => 
                (v.vehicleNumber && v.vehicleNumber.toLowerCase().includes(query)) ||
                (v.brand && v.brand.toLowerCase().includes(query)) ||
                (v.model && v.model.toLowerCase().includes(query)) ||
                (v.location && v.location.toLowerCase().includes(query)) ||
                (v.category && v.category.toLowerCase().includes(query))
            );
            renderTable(filtered);
        });

    } catch (error) {
        console.error("Error loading vehicles:", error);
        tableBody.innerHTML = `<tr><td colspan="7" class="text-center" style="color: #dc2626;">Error loading vehicle data.</td></tr>`;
    }
});

// Function to render table rows
function renderTable(vehiclesList) {
    const tableBody = document.getElementById("vehiclesTableBody");

    if (vehiclesList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No matching vehicles found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = "";

    vehiclesList.forEach((veh) => {
        const row = document.createElement("tr");

        const imageSrc = veh.image || "https://via.placeholder.com/80x50?text=No+Image";
        const statusClass = (veh.status && veh.status.toLowerCase() === "rented") ? "badge-rented" : "badge-active";
        const statusText = veh.status || "Available";

        row.innerHTML = `
            <td><img src="${imageSrc}" alt="${veh.model}" class="table-thumb"></td>
            <td><strong>${veh.vehicleNumber || "N/A"}</strong></td>
            <td>${veh.brand || ""} ${veh.model || "N/A"}</td>
            <td>${veh.category || "N/A"}</td>
            <td>${veh.location || "N/A"}</td>
            <td>LKR ${(veh.dailyRateLKR || 0).toLocaleString()}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
        `;

        tableBody.appendChild(row);
    });
}

// Helper function to fetch vehicles.json or fallback to localStorage cache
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
        // Merge without duplicates based on vehicleNumber (PK)
        cached.forEach(v => {
            if (!list.some(item => item.vehicleNumber === v.vehicleNumber)) {
                list.push(v);
            }
        });
    }

    return list;
}