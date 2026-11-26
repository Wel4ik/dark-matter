
document.addEventListener("DOMContentLoaded", () => {
  // =========================
  // DARK MATTER — MAIN SCRIPT
  // =========================

  // ELEMENTS
  const cartPanel = document.getElementById("cartPanel");
  const cartOverlay = document.getElementById("cartOverlay");
  const openCart = document.getElementById("openCart");
  const headerCart = document.getElementById("headerCart");
  const closeCart = document.getElementById("closeCart");

  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const cartCount = document.getElementById("cartCount");
  const checkoutButton = document.getElementById("checkoutButton");

  // =========================
  // CART STORAGE
  // =========================

  let cart = [];

  try {
    const saved = JSON.parse(
      localStorage.getItem("darkMatterCart")
    );

    if (Array.isArray(saved)) {
      cart = saved
        .filter(item =>
          item &&
          typeof item.name === "string" &&
          Number.isFinite(Number(item.price)) &&
          Number.isFinite(Number(item.quantity)) &&
          Number(item.quantity) > 0
        )
        .map(item => ({
          name: item.name,
          price: Number(item.price),
          quantity: Number(item.quantity)
        }));
    }
  } catch (error) {
    cart = [];
  }

  function saveCart() {
    try {
      localStorage.setItem(
        "darkMatterCart",
        JSON.stringify(cart)
      );
    } catch (error) {
      console.warn("Не удалось сохранить корзину.");
    }
  }

  // =========================
  // RENDER CART
  // =========================

  function renderCart() {
    let total = 0;
    let count = 0;

    if (cartItems) {
      cartItems.innerHTML = "";

      if (cart.length === 0) {
        cartItems.innerHTML =
          '<p class="empty-cart">Корзина пока пуста.</p>';
      }

      cart.forEach((item, index) => {
        total += item.price * item.quantity;
        count += item.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("strong");
        name.textContent = item.name;

        const price = document.createElement("span");
        price.textContent =
          `${item.price * item.quantity} ₽`;

        info.append(name, price);

        const controls = document.createElement("div");
        controls.className = "cart-controls";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.addEventListener("click", () => {
          changeQuantity(index, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => {
          changeQuantity(index, 1);
        });

        const remove = document.createElement("button");
        remove.className = "remove-item";
        remove.textContent = "×";
        remove.addEventListener("click", () => {
          removeItem(index);
        });

        controls.append(
          minus,
          quantity,
          plus,
          remove
        );

        row.append(info, controls);
        cartItems.appendChild(row);
      });
    }

    if (cartTotal) {
      cartTotal.textContent = `${total} ₽`;
    }

    if (cartCount) {
      cartCount.textContent = count;
    }

    saveCart();
  }

  function changeQuantity(index, amount) {
    if (!cart[index]) return;

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }

    renderCart();
  }

  function removeItem(index) {
    if (!cart[index]) return;

    cart.splice(index, 1);
    renderCart();
  }

  // =========================
  // OPEN / CLOSE CART
  // =========================

  function showCart() {
    cartPanel?.classList.add("active");
    cartOverlay?.classList.add("active");

    document.body.style.overflow = "hidden";
  }

  function hideCart() {
    cartPanel?.classList.remove("active");
    cartOverlay?.classList.remove("active");

    document.body.style.overflow = "";
  }

  openCart?.addEventListener("click", showCart);
  headerCart?.addEventListener("click", showCart);
  closeCart?.addEventListener("click", hideCart);
  cartOverlay?.addEventListener("click", hideCart);

  // =========================
  // ADD PRODUCTS
  // =========================

  document.querySelectorAll(".add-cart").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.name;
      const price = Number(button.dataset.price);

      if (!name || !Number.isFinite(price)) {
        console.warn("Проверь data-name и data-price:", button);
        return;
      }

      const existing = cart.find(
        item => item.name === name
      );

      if (existing) {
        existing.quantity++;
      } else {
        cart.push({
          name,
          price,
          quantity: 1
        });
      }

      renderCart();

      const oldText = button.textContent;
      button.textContent = "ДОБАВЛЕНО ✓";

      setTimeout(() => {
        button.textContent = oldText;
      }, 1000);
    });
  });

  // =========================
  // FILTER PRODUCTS
  // =========================

  const filterButtons =
    document.querySelectorAll(".filter-btn");

  const products =
    document.querySelectorAll(".product-card");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      products.forEach(product => {
        const category = product.dataset.category;

        product.hidden =
          filter !== "all" && category !== filter;
      });
    });
  });

  // =========================
  // MOBILE NAVIGATION
  // =========================

  const mobileMenuBtn =
    document.getElementById("mobileMenuBtn");

  const navigation =
    document.getElementById("navigation");

  mobileMenuBtn?.addEventListener("click", () => {
    if (!navigation) return;

    const isOpen =
      navigation.classList.toggle("active");

    mobileMenuBtn.textContent =
      isOpen ? "×" : "☰";
  });

  navigation?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");

      if (mobileMenuBtn) {
        mobileMenuBtn.textContent = "☰";
      }
    });
  });

  // =========================
  // CHECKOUT
  // =========================

  const checkoutOverlay =
    document.getElementById("checkoutOverlay");

  const closeCheckout =
    document.getElementById("closeCheckout");

  const checkoutForm =
    document.getElementById("checkoutForm");

  const checkoutItems =
    document.getElementById("checkoutItems");

  const checkoutTotal =
    document.getElementById("checkoutTotal");

  const orderType =
    document.getElementById("orderType");

  const addressField =
    document.getElementById("addressField");

  const customerAddress =
    document.getElementById("customerAddress");

  const orderSuccess =
    document.getElementById("orderSuccess");

  const finishOrder =
    document.getElementById("finishOrder");

  function openCheckout() {
    if (cart.length === 0) {
      alert("Сначала добавьте товары в корзину!");
      return;
    }

    if (
      !checkoutOverlay ||
      !checkoutItems ||
      !checkoutTotal ||
      !checkoutForm ||
      !orderSuccess
    ) {
      console.error("Не найдены элементы оформления заказа.");
      return;
    }

    checkoutItems.innerHTML = "";

    let total = 0;

    cart.forEach(item => {
      const row = document.createElement("p");

      const name = document.createElement("span");
      name.textContent =
        `${item.name} × ${item.quantity}`;

      const price = document.createElement("strong");
      price.textContent =
        `${item.price * item.quantity} ₽`;

      row.append(name, price);
      checkoutItems.appendChild(row);

      total += item.price * item.quantity;
    });

    checkoutTotal.textContent = `${total} ₽`;

    checkoutForm.hidden = false;
    orderSuccess.hidden = true;

    hideCart();

    checkoutOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeCheckoutWindow() {
    checkoutOverlay?.classList.remove("active");
    document.body.style.overflow = "";
  }

  checkoutButton?.addEventListener(
    "click",
    openCheckout
  );

  closeCheckout?.addEventListener(
    "click",
    closeCheckoutWindow
  );

  finishOrder?.addEventListener(
    "click",
    closeCheckoutWindow
  );

  checkoutOverlay?.addEventListener("click", event => {
    if (event.target === checkoutOverlay) {
      closeCheckoutWindow();
    }
  });

  orderType?.addEventListener("change", () => {
    const delivery =
      orderType.value === "delivery";

    if (addressField) {
      addressField.hidden = !delivery;
    }

    if (customerAddress) {
      customerAddress.required = delivery;
    }
  });

  checkoutForm?.addEventListener("submit", event => {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Корзина пуста!");
      closeCheckoutWindow();
      return;
    }

    if (!checkoutForm.reportValidity()) return;

    const nameInput =
      document.getElementById("customerName");

    const phoneInput =
      document.getElementById("customerPhone");

    if (!nameInput || !phoneInput || !orderType) {
      console.error("Не найдены поля формы заказа.");
      return;
    }

    const order = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),

      type: orderType.value,

      address:
        orderType.value === "delivery"
          ? (customerAddress?.value.trim() || "")
          : "Самовывоз",

      items: cart.map(item => ({ ...item })),

      total: cart.reduce(
        (sum, item) =>
          sum + item.price * item.quantity,
        0
      )
    };

    console.log(
      "Демонстрационный заказ:",
      order
    );

    cart = [];
    renderCart();

    checkoutForm.hidden = true;
    orderSuccess.hidden = false;
  });

  // =========================
  // SECTION ANIMATIONS
  // =========================

  const animatedSections =
    document.querySelectorAll(
      ".about, .menu, .gallery, .reviews, .contacts"
    );

  if ("IntersectionObserver" in window) {
    const sectionObserver =
      new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add(
              "section-visible"
            );

            sectionObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.12
      });

    animatedSections.forEach(section => {
      section.classList.add("section-hidden");
      sectionObserver.observe(section);
    });

    // =========================
    // PRODUCT ANIMATIONS
    // =========================

    const cards =
      document.querySelectorAll(".product-card");

    const productObserver =
      new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add(
              "product-visible"
            );

            productObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1
      });

    cards.forEach((card, index) => {
      card.classList.add("product-hidden");

      card.style.transitionDelay =
        `${(index % 4) * 0.15}s`;

      productObserver.observe(card);
    });

  } else {
    animatedSections.forEach(section => {
      section.classList.add("section-visible");
    });

    document.querySelectorAll(".product-card")
      .forEach(card => {
        card.classList.add("product-visible");
      });
  }

  // =========================
  // INITIALIZE CART
  // =========================

  renderCart();

  // ESCAPE KEY
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      hideCart();
      closeCheckoutWindow();
    }
  });

});

