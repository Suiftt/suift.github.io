const PRODUCT_DETAILS = {
  espresso: {
    category: "Espresso Bar",
    title: "House Espresso",
    price: "₱65.00",
    img: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=900&q=80",
    alt: "Rich shot of house espresso with golden crema",
    description:
      "Pulled daily from our seasonal house blend at a 1:2 ratio for a syrupy, balanced shot. Expect dark chocolate upfront, toasted hazelnut in the middle, and a clean cocoa finish that holds up on its own or over milk.",
    meta: [
      ["Origin", "Washed Benguet & Brazil blend"],
      ["Roast", "Medium-dark"],
      ["Serving", "Double shot (60 ml)"]
    ]
  },
  cortado: {
    category: "Milk Drinks",
    title: "Oat Cortado",
    price: "₱80.00",
    img: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=900&q=80",
    alt: "Creamy oat cortado served in a small glass",
    description:
      "Equal parts double ristretto and lightly steamed barista oat milk. The shorter extraction brings out a mellow sweetness that pairs smoothly with the oat milk without overpowering the coffee.",
    meta: [
      ["Milk", "Barista oat milk (dairy-free)"],
      ["Serving", "130 ml, served hot"],
      ["Notes", "Caramel, toasted oat, cocoa"]
    ]
  },
  pourover: {
    category: "Filter Coffee",
    title: "Single-Origin Pour-Over",
    price: "₱75.00",
    img: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
    alt: "Freshly brewed single-origin pour-over coffee",
    description:
      "Hand-poured in a V60 to order for a crisp, tea-like cup. As it cools, the cup opens up from jasmine and bergamot aromatics into bright citrus acidity and a clean honeyed finish.",
    meta: [
      ["Method", "Hario V60 paper filter"],
      ["Roast", "Light-medium"],
      ["Brew time", "Approx. 3 minutes"]
    ]
  },
  croissant: {
    category: "Morning Bakery",
    title: "Butter Croissant",
    price: "₱55.25",
    img: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80",
    alt: "Golden flaky butter croissants fresh from the oven",
    description:
      "Naturally leavened dough laminated over three days with cultured butter and baked fresh every morning. Shatteringly crisp on the outside with a soft, open honeycomb interior.",
    meta: [
      ["Baked", "Daily before opening"],
      ["Allergens", "Wheat, dairy, egg wash"],
      ["Best paired with", "House Espresso or Pour-Over"]
    ]
  }
};

const modal = document.getElementById("productModal");
const modalClose = document.getElementById("modalClose");
const modalImg = document.getElementById("modalImg");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalPrice = document.getElementById("modalPrice");
const modalDesc = document.getElementById("modalDesc");
const modalMeta = document.getElementById("modalMeta");

function openModal(key) {
  const item = PRODUCT_DETAILS[key];
  if (!item) return;

  modalImg.src = item.img;
  modalImg.alt = item.alt;
  modalCategory.textContent = item.category;
  modalTitle.textContent = item.title;
  modalPrice.textContent = item.price;
  modalDesc.textContent = item.description;

  modalMeta.innerHTML = item.meta
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
    .join("");

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll(".menu-card[data-item]").forEach((card) => {
  card.addEventListener("click", () => openModal(card.dataset.item));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openModal(card.dataset.item);
    }
  });
});

modalClose.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("is-open")) {
    closeModal();
  }
});