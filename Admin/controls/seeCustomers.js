let allCustomers = [];

document.addEventListener("DOMContentLoaded", async function () {
    const tableBody = document.getElementById("customersTableBody");
    const searchInput = document.getElementById("customerSearchInput");

    try {
        allCustomers = await loadCustomersData();

        if (allCustomers.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" class="text-center">No customer records found in database.</td></tr>`;
            return;
        }

        renderTable(allCustomers);

        // Real-time search filter listener
        searchInput.addEventListener("input", function (e) {
            const query = e.target.value.toLowerCase().trim();
            const filtered = allCustomers.filter(c => 
                (c.fullName && c.fullName.toLowerCase().includes(query)) ||
                (c.email && c.email.toLowerCase().includes(query)) ||
                (c.nic && c.nic.toLowerCase().includes(query)) ||
                (c.phone && c.phone.toLowerCase().includes(query))
            );
            renderTable(filtered);
        });

    } catch (error) {
        console.error("Error loading customers:", error);
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center" style="color: #dc2626;">Error loading customer data.</td></tr>`;
    }
});

// Function to render table rows
function renderTable(customersList) {
    const tableBody = document.getElementById("customersTableBody");

    if (customersList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center">No matching customers found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = "";

    customersList.forEach((cust, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${cust.fullName || "N/A"}</strong></td>
            <td>${cust.email || "N/A"}</td>
            <td>${cust.phone || "N/A"}</td>
            <td>${cust.nic || cust.passport || "N/A"}</td>
            <td><span class="badge-active">Active</span></td>
        `;

        tableBody.appendChild(row);
    });
}

// Helper function to fetch customers.json or fallback to localStorage cache
async function loadCustomersData() {
    let list = [];
    try {
        const response = await fetch("../../DB/customers.json");
        if (response.ok) {
            const data = await response.json();
            list = data.customers || [];
        }
    } catch (err) {
        console.warn("Could not fetch root customers.json directly.");
    }

    const cached = JSON.parse(localStorage.getItem("mock_customers_db"));
    if (cached && cached.length > 0) {
        // Merge without duplicates based on email
        cached.forEach(c => {
            if (!list.some(item => item.email === c.email)) {
                list.push(c);
            }
        });
    }

    return list;
}