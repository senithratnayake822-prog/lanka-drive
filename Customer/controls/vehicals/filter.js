document.addEventListener("DOMContentLoaded", () => {
    const optionBar = document.querySelector(".filter");
    const container = document.getElementById("vehicle-container");
    if (!optionBar || !container) return;

    const categoryButtons = optionBar.querySelectorAll('button[type="button"]');
    const priceSelect = document.getElementById("price");
    const filterBtn = optionBar.querySelector('button[type="submit"]');

    let selectedCategory = null;

    categoryButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (btn.id === "all") {
                categoryButtons.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                selectedCategory = null;
            } else if (btn.classList.contains("active")) {
                btn.classList.remove("active");
                selectedCategory = null;
            } else {
                categoryButtons.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                selectedCategory = btn.id.toLowerCase();
            }
        });
    });

    function getPrice(card) {
        const priceText = card.querySelector(".price")?.textContent || "0";
        return Number(priceText.replace(/[^0-9.]/g, "")) || 0;
    }

    function matchesCategory(card, category) {
        if (!category) return true;
        const cardCategory = (card.querySelector(".category")?.textContent || "").toLowerCase();
        if (category === "scooters") return cardCategory.includes("scooter");
        if (category === "car") return cardCategory.includes("car") || cardCategory.includes("sedan") || cardCategory.includes("hatchback");
        return cardCategory.includes(category);
    }

    filterBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        const cards = Array.from(container.children);

        cards.sort((a, b) => {
            const diff = getPrice(a) - getPrice(b);
            return priceSelect?.value === "h-l" ? -diff : diff;
        });

        cards.forEach((card) => {
            card.style.display = matchesCategory(card, selectedCategory) ? "" : "none";
            container.appendChild(card);
        });
    });
});
