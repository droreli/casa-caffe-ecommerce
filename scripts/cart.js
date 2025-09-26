const products = [
  {
    id: "linea-nova",
    name: "Linea Nova",
    price: 3290,
    description: "Dual-boiler precision with tactile controls.",
    image: "assets/images/linea-nova.jpg",
  },
  {
    id: "velocita-pro",
    name: "Velocità Pro",
    price: 4150,
    description: "PID temperature profiling and velvet pre-infusion.",
    image: "assets/images/velocita-pro.jpg",
  },
  {
    id: "alba-compact",
    name: "Alba Compact",
    price: 1980,
    description: "Scandinavian minimalism in a compact frame.",
    image: "assets/images/alba-compact.jpg",
  },
  {
    id: "affetto-one",
    name: "Affetto One",
    price: 2490,
    description: "Single-boiler simplicity with intuitive dosing.",
    image: "assets/images/affetto-one.jpg",
  },
  {
    id: "moda-elevata",
    name: "Moda Elevata",
    price: 3580,
    description: "Saturated grouphead for barista-level consistency.",
    image: "assets/images/moda-elevata.jpg",
  },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

const cartState = {
  items: [],
};

const selectors = {
  productGrid: document.querySelector("[data-product-grid]"),
  cartToggleButtons: document.querySelectorAll("[data-cart-toggle]"),
  cartPanel: document.querySelector("[data-cart-panel]"),
  cartBackdrop: document.querySelector("[data-cart-backdrop]"),
  cartItems: document.querySelector("[data-cart-items]"),
  cartTotal: document.querySelector("[data-cart-total]"),
  cartCount: document.querySelector("[data-cart-count]"),
  checkoutButton: document.querySelector("[data-cart-checkout]"),
};

const loadCart = () => {
  try {
    const persisted = localStorage.getItem("casa-caffe-cart");
    if (persisted) {
      cartState.items = JSON.parse(persisted);
    }
  } catch (error) {
    console.warn("Failed to load cart", error);
  }
};

const saveCart = () => {
  try {
    localStorage.setItem("casa-caffe-cart", JSON.stringify(cartState.items));
  } catch (error) {
    console.warn("Failed to save cart", error);
  }
};

const renderProducts = () => {
  if (!selectors.productGrid) return;

  const cards = products
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" />
          <div class="product-card__body">
            <h2>${product.name}</h2>
            <p>${product.description}</p>
            <div class="product-card__footer">
              <span>${formatCurrency(product.price)}</span>
              <button type="button" data-add-to-cart="${product.id}">
                Add to Cart
              </button>
            </div>
          </div>
        </article>
      `,
    )
    .join("\n");

  selectors.productGrid.innerHTML = cards;
};

const renderCart = () => {
  if (!selectors.cartItems) return;

  if (cartState.items.length === 0) {
    selectors.cartItems.innerHTML =
      '<p class="cart-panel__empty">Your cart is thoughtfully empty.</p>';
  } else {
    selectors.cartItems.innerHTML = cartState.items
      .map(
        (item, index) => `
          <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" />
            <div class="cart-item__details">
              <div class="cart-item__header">
                <h3>${item.name}</h3>
                <button
                  type="button"
                  class="cart-item__remove"
                  data-remove-from-cart="${index}"
                  aria-label="Remove ${item.name} from cart"
                >
                  Remove
                </button>
              </div>
              <p>${formatCurrency(item.price)}</p>
            </div>
          </div>
        `,
      )
      .join("\n");
  }

  const total = cartState.items.reduce((sum, item) => sum + item.price, 0);
  selectors.cartTotal.textContent = formatCurrency(total);
  selectors.cartCount.textContent = cartState.items.length;

  const hasItems = cartState.items.length > 0;
  if (selectors.checkoutButton) {
    selectors.checkoutButton.toggleAttribute("disabled", !hasItems);
  }
};

const addToCart = (productId) => {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  cartState.items = [...cartState.items, product];
  saveCart();
  renderCart();
  openCart();
};

const removeFromCart = (index) => {
  if (index < 0 || index >= cartState.items.length) return;

  cartState.items = cartState.items.filter((_, itemIndex) => itemIndex !== index);
  saveCart();
  renderCart();
};

const openCart = () => {
  selectors.cartPanel?.classList.add("cart-panel--active");
  selectors.cartBackdrop?.classList.add("cart-panel__backdrop--active");
  document.body.classList.add("no-scroll");
};

const closeCart = () => {
  selectors.cartPanel?.classList.remove("cart-panel--active");
  selectors.cartBackdrop?.classList.remove("cart-panel__backdrop--active");
  document.body.classList.remove("no-scroll");
};

const handleAddToCart = (event) => {
  const target = event.target.closest("[data-add-to-cart]");
  if (!target) return;
  const productId = target.getAttribute("data-add-to-cart");
  addToCart(productId);
};

const bindEvents = () => {
  selectors.productGrid?.addEventListener("click", handleAddToCart);

  selectors.cartToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isActive =
        selectors.cartPanel.classList.contains("cart-panel--active");
      if (isActive) {
        closeCart();
      } else {
        openCart();
      }
    });
  });

  selectors.cartBackdrop?.addEventListener("click", closeCart);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
    }
  });

  selectors.cartItems?.addEventListener("click", (event) => {
    const target = event.target.closest("[data-remove-from-cart]");
    if (!target) return;
    const index = Number.parseInt(target.getAttribute("data-remove-from-cart"), 10);
    if (Number.isNaN(index)) return;
    removeFromCart(index);
  });
};

const initializePage = () => {
  loadCart();
  renderProducts();
  renderCart();
  bindEvents();
};

document.addEventListener("DOMContentLoaded", initializePage);
