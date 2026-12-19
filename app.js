/**
 * OASIS LOUNGE BAR & RESTAURANT — INTERACTIVE FRONTEND APPLICATION
 * ----------------------------------------------------------------
 * Pure Vanilla JS: zero frameworks, zero dependencies, instant 3G execution.
 * Strictly inline SVG icons (zero emojis). Reads all config & menu items from
 * window.RESTAURANT_DATA (menu-data.js).
 */

(function () {
  "use strict";

  const data = window.RESTAURANT_DATA;
  if (!data || !data.business || !Array.isArray(data.menuItems)) {
    console.error("RESTAURANT_DATA is missing or malformed. Check menu-data.js.");
    return;
  }

  const { business, categories, menuItems } = data;
  const deliveryAreas = Array.isArray(data.deliveryAreas) ? data.deliveryAreas : [];
  const CURRENCY = business.currency || "GH₵";

  // Crisp inline SVG icon fragments (zero emojis / zero dingbat glyphs)
  const ICONS = {
    minus:
      '<svg class="ui-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    plus:
      '<svg class="ui-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    check:
      '<svg class="ui-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    pin:
      '<svg class="ui-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"></path><circle cx="12" cy="11" r="2.2"></circle></svg>',
    alert:
      '<svg class="ui-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
  };

  // Application State
  const state = {
    activeCategory: "all",
    selectedVariants: {}, // { [itemId]: variantId }
    cart: new Map(),      // cartKey -> { key, itemId, variantId, title, unitPrice, qty }
    fulfillment: "pickup", // "pickup" | "delivery"
    landmarkHighlightIdx: -1,
    landmarkMatches: [],
    deliveryCoords: null, // { lat: number, lng: number } when My Location is used
    seatingOptions: [],
    seatingHighlightIdx: 0,
    calViewYear: new Date().getFullYear(),
    calViewMonth: new Date().getMonth()
  };

  // Initialize default variant selection for multi-option menu items
  menuItems.forEach((item) => {
    if (Array.isArray(item.variants) && item.variants.length > 0) {
      state.selectedVariants[item.id] = item.variants[0].id;
    }
  });

  // DOM References
  const els = {
    brandLogo: document.getElementById("brand-logo"),
    wordmark: document.getElementById("brand-wordmark"),
    subtitle: document.getElementById("brand-subtitle"),
    statusBadge: document.getElementById("live-status-badge"),
    statusText: document.getElementById("live-status-text"),

    heroImage: document.getElementById("hero-image"),
    heroSocialProofText: document.getElementById("hero-social-proof-text"),
    heroHeadline: document.getElementById("hero-headline"),
    heroSubheadline: document.getElementById("hero-subheadline"),
    heroOrderCta: document.getElementById("hero-order-cta"),
    heroBookCta: document.getElementById("hero-book-cta"),
    sectionBookCta: document.getElementById("section-book-cta"),

    previewBanner: document.getElementById("preview-demo-banner"),
    previewBannerText: document.getElementById("preview-demo-banner-text"),
    categoryBar: document.getElementById("category-filter-bar"),
    menuGrid: document.getElementById("menu-grid"),

    privateDiningDesc: document.getElementById("private-dining-desc"),
    privateDiningWatermark: document.getElementById("private-dining-watermark"),

    mapIframe: document.getElementById("google-map-iframe"),
    footerAddressText: document.getElementById("footer-address-text"),
    footerAddressDetail: document.getElementById("footer-address-detail"),
    directionsBtn: document.getElementById("get-directions-btn"),
    directionsLabel: document.getElementById("get-directions-label"),
    mapLocateBtn: document.getElementById("map-locate-btn"),
    mapLocateLabel: document.getElementById("map-locate-label"),
    mapLocationStatus: document.getElementById("map-location-status"),
    mapLocationStatusText: document.getElementById("map-location-status-text"),
    mapResetBtn: document.getElementById("map-reset-btn"),
    footerHours: document.getElementById("footer-hours"),
    footerPhones: document.getElementById("footer-phone-buttons"),
    footerLogo: document.getElementById("footer-logo"),
    footerCopyright: document.getElementById("footer-copyright"),

    stickyCartWrap: document.getElementById("sticky-cart-wrap"),
    stickyCartBtn: document.getElementById("sticky-cart-btn"),
    stickyCartSummary: document.getElementById("sticky-cart-summary"),

    backdrop: document.getElementById("sheet-backdrop"),

    cartDrawer: document.getElementById("cart-drawer"),
    closeCartBtn: document.getElementById("close-cart-btn"),
    cartItemsList: document.getElementById("cart-items-list"),
    cartSubtotalAmount: document.getElementById("cart-subtotal-amount"),
    orderForm: document.getElementById("whatsapp-order-form"),
    togglePickupBtn: document.getElementById("toggle-pickup-btn"),
    toggleDeliveryBtn: document.getElementById("toggle-delivery-btn"),
    deliveryFeeNote: document.getElementById("delivery-fee-note"),
    deliveryFeeNoteText: document.getElementById("delivery-fee-note-text"),
    customerNameInput: document.getElementById("order-customer-name"),
    deliveryLandmarkGroup: document.getElementById("delivery-landmark-group"),
    deliveryLandmarkInput: document.getElementById("order-delivery-landmark"),
    landmarkCombobox: document.getElementById("landmark-combobox"),
    landmarkSuggestions: document.getElementById("landmark-suggestions"),
    landmarkClearBtn: document.getElementById("landmark-clear-btn"),
    deliveryLocateBtn: document.getElementById("delivery-locate-btn"),
    deliveryLocateLabel: document.getElementById("delivery-locate-label"),
    landmarkHint: document.getElementById("landmark-hint"),
    deliveryNoteGroup: document.getElementById("delivery-note-group"),
    deliveryNoteInput: document.getElementById("order-delivery-note"),
    orderFormError: document.getElementById("order-form-error"),
    cartDemoNote: document.getElementById("cart-demo-route-note"),

    resModal: document.getElementById("reservation-modal"),
    closeResBtn: document.getElementById("close-reservation-btn"),
    resForm: document.getElementById("reservation-form"),
    resName: document.getElementById("res-name"),
    datetimePickerBlock: document.getElementById("datetime-picker-block"),
    resDate: document.getElementById("res-date"),
    resDateTrigger: document.getElementById("res-date-trigger"),
    resDateLabel: document.getElementById("res-date-label"),
    resDatePopover: document.getElementById("res-date-popover"),
    calPrevBtn: document.getElementById("cal-prev-btn"),
    calNextBtn: document.getElementById("cal-next-btn"),
    calMonthLabel: document.getElementById("cal-month-label"),
    calDaysGrid: document.getElementById("cal-days-grid"),
    resTime: document.getElementById("res-time"),
    resTimeTrigger: document.getElementById("res-time-trigger"),
    resTimeLabel: document.getElementById("res-time-label"),
    resTimePopover: document.getElementById("res-time-popover"),
    timeSlotsContainer: document.getElementById("time-slots-container"),
    resGuests: document.getElementById("res-guests"),
    resGuestsDec: document.getElementById("res-guests-dec"),
    resGuestsInc: document.getElementById("res-guests-inc"),
    resSeating: document.getElementById("res-seating"),
    seatingSelect: document.getElementById("seating-select"),
    resSeatingTrigger: document.getElementById("res-seating-trigger"),
    resSeatingLabel: document.getElementById("res-seating-label"),
    resSeatingMenu: document.getElementById("res-seating-menu"),
    resFormError: document.getElementById("res-form-error"),
    resDemoNote: document.getElementById("res-demo-route-note")
  };

  /* --------------------------------------------------------------------------
     UTILITIES
     -------------------------------------------------------------------------- */

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(amount) {
    const num = Number(amount) || 0;
    const formatted = Number.isInteger(num)
      ? num.toLocaleString("en-US")
      : num.toFixed(2);
    return `${CURRENCY} ${formatted}`;
  }

  function sanitizePhoneDigits(phone) {
    return String(phone || "").replace(/[^\d]/g, "");
  }

  function getActiveWhatsAppNumber() {
    const raw = business.demoMode
      ? business.demoWhatsappNumber
      : business.liveWhatsappNumber;
    return sanitizePhoneDigits(raw);
  }

  function openWhatsAppUrl(url) {
    window.__LAST_WHATSAPP_URL__ = url;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      window.location.href = url;
    }
  }

  /* --------------------------------------------------------------------------
     REAL BROWSER GEOLOCATION & REVERSE-GEOCODING (ZERO MOCKED DATA)
     -------------------------------------------------------------------------- */

  function requestUserCoordinates() {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        reject(new Error("Location detection is not supported by this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6))
          });
        },
        (err) => {
          if (err && err.code === 1) {
            reject(new Error("Location access was denied. Enable GPS permission or search your Tamale area manually."));
          } else if (err && err.code === 2) {
            reject(new Error("Unable to detect your GPS signal right now. Please search or type your landmark."));
          } else if (err && err.code === 3) {
            reject(new Error("Location request timed out. Try again or type your Tamale area."));
          } else {
            reject(new Error("Could not read your current location. Please type your Tamale area."));
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    });
  }

  async function reverseGeocodeCoords(lat, lng) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;

    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&zoom=16&addressdetails=1`;

      const res = await fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller ? controller.signal : undefined
      });

      if (!res.ok) return null;
      const json = await res.json();
      const addr = json && json.address ? json.address : {};

      const parts = [
        addr.road || addr.neighbourhood || addr.suburb || addr.quarter || addr.residential,
        addr.suburb && addr.suburb !== addr.road ? addr.suburb : null,
        addr.city || addr.town || addr.village || addr.county
      ].filter(Boolean);

      const deduped = [];
      parts.forEach((p) => {
        if (!deduped.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
          deduped.push(p);
        }
      });

      return deduped.length > 0 ? deduped.join(", ") : null;
    } catch {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /* --------------------------------------------------------------------------
     STATIC BUSINESS HYDRATION & LIVE CLOCK BADGE
     -------------------------------------------------------------------------- */

  function hydrateBusinessDetails() {
    const plaqueLogo = business.logoDark || business.logoLight;
    if (els.brandLogo && plaqueLogo) {
      els.brandLogo.src = plaqueLogo;
      els.brandLogo.alt = business.wordmark || "OASIS";
    }
    if (els.footerLogo && plaqueLogo) {
      els.footerLogo.src = plaqueLogo;
      els.footerLogo.alt = business.fullName || "Oasis Lounge";
    }
    if (els.privateDiningWatermark && business.logoAccent) {
      els.privateDiningWatermark.src = business.logoAccent;
    }
    if (els.wordmark) els.wordmark.textContent = business.wordmark;
    if (els.subtitle) els.subtitle.textContent = business.subtitle;

    if (business.hero) {
      if (els.heroSocialProofText) els.heroSocialProofText.textContent = business.hero.socialProof;
      if (els.heroHeadline) els.heroHeadline.textContent = business.hero.headline;
      if (els.heroSubheadline) els.heroSubheadline.textContent = business.hero.subheadline;
      if (els.heroImage && business.hero.image) els.heroImage.src = business.hero.image;
      if (els.heroOrderCta && business.hero.primaryCta) {
        els.heroOrderCta.textContent = business.hero.primaryCta;
      }
      if (els.heroBookCta && business.hero.secondaryCta) {
        els.heroBookCta.textContent = business.hero.secondaryCta;
      }
    }

    // Preview Demo Banner & Demo Route Footnotes
    if (els.previewBanner) {
      if (business.demoMode && business.previewBannerText) {
        els.previewBanner.hidden = false;
        if (els.previewBannerText) {
          els.previewBannerText.textContent = business.previewBannerText;
        }
      } else {
        els.previewBanner.hidden = true;
      }
    }
    if (els.cartDemoNote) els.cartDemoNote.hidden = !business.demoMode;
    if (els.resDemoNote) els.resDemoNote.hidden = !business.demoMode;

    // Fulfillment labels
    if (business.fulfillment) {
      if (els.togglePickupBtn) {
        els.togglePickupBtn.textContent = business.fulfillment.pickupLabel;
      }
      if (els.toggleDeliveryBtn) {
        els.toggleDeliveryBtn.textContent = business.fulfillment.deliveryLabel;
      }
      if (els.deliveryFeeNoteText) {
        els.deliveryFeeNoteText.textContent = business.fulfillment.deliveryFeeNote;
      }
      if (els.deliveryLandmarkInput && business.fulfillment.landmarkPlaceholder) {
        els.deliveryLandmarkInput.placeholder = business.fulfillment.landmarkPlaceholder;
      }
    }

    // Reservation options (supports both { label, note } objects and plain strings)
    if (business.reservations) {
      if (els.privateDiningDesc && business.reservations.description) {
        els.privateDiningDesc.textContent = business.reservations.description;
      }
      if (Array.isArray(business.reservations.seatingTypes)) {
        state.seatingOptions = business.reservations.seatingTypes.map((entry) =>
          typeof entry === "string"
            ? { label: entry, note: "" }
            : { label: entry.label || "", note: entry.note || "" }
        );
        const initialLabel = state.seatingOptions[0]
          ? state.seatingOptions[0].label
          : "Main Lounge";
        selectSeatingType(initialLabel, false);
        renderSeatingMenu();
      }
    }

    // Default reservation date = today & default time = 7:00 PM
    selectReservationDate(getTodayISO(), false);
    selectReservationTime("19:00", false);
    renderCalendar();
    renderTimeSlots();

    // Footer Map, Hours & Phone buttons
    if (business.map) {
      if (els.mapIframe && business.map.embedUrl) els.mapIframe.src = business.map.embedUrl;
      if (els.directionsBtn && business.map.directionsUrl) {
        els.directionsBtn.href = business.map.directionsUrl;
      }
    }
    if (els.footerAddressText) els.footerAddressText.textContent = business.address;
    if (els.footerAddressDetail) els.footerAddressDetail.textContent = business.address;
    if (els.footerHours && business.hours) {
      els.footerHours.textContent = business.hours.scheduleLabel;
    }
    if (els.footerPhones && Array.isArray(business.phones)) {
      els.footerPhones.innerHTML = business.phones
        .map(
          (p, idx) => `
            <a class="tel-btn" href="tel:${escapeHtml(p.tel)}" id="tel-btn-${idx + 1}">
              <span class="tel-number">${escapeHtml(p.label)}</span>
              <span class="tel-tag">${escapeHtml(p.tag || "Call Now")}</span>
            </a>
          `
        )
        .join("");
    }
    if (els.footerCopyright) {
      const year = new Date().getFullYear();
      els.footerCopyright.textContent = `© ${year} ${business.fullName} · ${business.neighborhood}, ${business.city}`;
    }
  }

  function updateLiveStatusBadge() {
    if (!els.statusBadge || !els.statusText || !business.hours) return;
    const now = new Date();
    const hour = now.getHours();
    const openHour = Number(business.hours.openHour24 ?? 9);
    const closeHour = Number(business.hours.closeHour24 ?? 23);

    const isOpen = hour >= openHour && hour < closeHour;
    if (isOpen) {
      els.statusBadge.classList.remove("is-closed");
      els.statusText.textContent = business.hours.openBadgeText || "Open until 11 PM";
    } else {
      els.statusBadge.classList.add("is-closed");
      els.statusText.textContent = business.hours.closedBadgeText || "Opens 9 AM";
    }
  }

  /* --------------------------------------------------------------------------
     MENU & CATEGORY FILTERING
     -------------------------------------------------------------------------- */

  function getItemActiveVariant(item) {
    if (!Array.isArray(item.variants) || item.variants.length === 0) {
      return null;
    }
    const selectedId = state.selectedVariants[item.id] || item.variants[0].id;
    return item.variants.find((v) => v.id === selectedId) || item.variants[0];
  }

  function makeCartKey(itemId, variantId) {
    return variantId ? `${itemId}__${variantId}` : itemId;
  }

  function getCartQty(itemId, variantId) {
    const entry = state.cart.get(makeCartKey(itemId, variantId));
    return entry ? entry.qty : 0;
  }

  function getTotalItemQtyAcrossVariants(itemId) {
    let sum = 0;
    state.cart.forEach((entry) => {
      if (entry.itemId === itemId) sum += entry.qty;
    });
    return sum;
  }

  function renderCategories() {
    if (!els.categoryBar) return;

    els.categoryBar.innerHTML = categories
      .map((cat) => {
        const count =
          cat.id === "all"
            ? menuItems.length
            : menuItems.filter((m) => m.category === cat.id).length;
        const isActive = state.activeCategory === cat.id;
        return `
          <button
            type="button"
            role="tab"
            id="cat-tab-${escapeHtml(cat.id)}"
            aria-selected="${isActive ? "true" : "false"}"
            class="category-tab ${isActive ? "is-active" : ""}"
            data-category-id="${escapeHtml(cat.id)}"
          >
            <span>${escapeHtml(cat.label)}</span>
            <span class="category-count">(${count})</span>
          </button>
        `;
      })
      .join("");
  }

  function renderMenuGrid() {
    if (!els.menuGrid) return;

    const visibleItems =
      state.activeCategory === "all"
        ? menuItems
        : menuItems.filter((item) => item.category === state.activeCategory);

    els.menuGrid.innerHTML = visibleItems
      .map((item) => {
        const activeVariant = getItemActiveVariant(item);
        const activePrice = activeVariant ? activeVariant.price : item.price;
        const activeVariantId = activeVariant ? activeVariant.id : null;
        const currentQty = getCartQty(item.id, activeVariantId);
        const anyInCart = getTotalItemQtyAcrossVariants(item.id) > 0;

        const variantsHtml = Array.isArray(item.variants)
          ? `
            <div class="variant-selector" role="group" aria-label="${escapeHtml(item.name)} options">
              ${item.variants
                .map((v) => {
                  const isSelected = activeVariant && activeVariant.id === v.id;
                  const vQty = getCartQty(item.id, v.id);
                  const qtySuffix = vQty > 0 ? ` · ${vQty} in order` : "";
                  return `
                    <button
                      type="button"
                      class="variant-pill ${isSelected ? "is-selected" : ""}"
                      data-action="select-variant"
                      data-item-id="${escapeHtml(item.id)}"
                      data-variant-id="${escapeHtml(v.id)}"
                      id="variant-${escapeHtml(item.id)}-${escapeHtml(v.id)}"
                    >
                      ${escapeHtml(v.label)} · ${formatMoney(v.price)}${escapeHtml(qtySuffix)}
                    </button>
                  `;
                })
                .join("")}
            </div>
          `
          : "";

        const actionControlHtml =
          currentQty > 0
            ? `
              <div class="qty-stepper" aria-label="Quantity selector for ${escapeHtml(item.name)}">
                <button
                  type="button"
                  class="qty-btn"
                  data-action="decrement"
                  data-item-id="${escapeHtml(item.id)}"
                  data-variant-id="${escapeHtml(activeVariantId || "")}"
                  id="dec-btn-${escapeHtml(item.id)}"
                  aria-label="Remove one ${escapeHtml(item.name)}"
                >${ICONS.minus}</button>
                <span class="qty-value" id="qty-val-${escapeHtml(item.id)}">${currentQty}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-action="increment"
                  data-item-id="${escapeHtml(item.id)}"
                  data-variant-id="${escapeHtml(activeVariantId || "")}"
                  id="inc-btn-${escapeHtml(item.id)}"
                  aria-label="Add one more ${escapeHtml(item.name)}"
                >${ICONS.plus}</button>
              </div>
            `
            : `
              <button
                type="button"
                class="add-btn"
                data-action="increment"
                data-item-id="${escapeHtml(item.id)}"
                data-variant-id="${escapeHtml(activeVariantId || "")}"
                id="add-btn-${escapeHtml(item.id)}"
              >
                ${ICONS.plus}
                <span>Add</span>
              </button>
            `;

        return `
          <article
            class="menu-card ${anyInCart ? "has-in-cart" : ""}"
            id="card-${escapeHtml(item.id)}"
          >
            <div class="menu-card-top">
              <div class="menu-card-media">
                <img
                  src="${escapeHtml(item.image)}"
                  alt="${escapeHtml(item.name)}"
                  width="320"
                  height="240"
                  loading="lazy"
                />
              </div>
              <div class="menu-card-body">
                ${item.badge ? `<span class="menu-card-badge">${escapeHtml(item.badge)}</span>` : ""}
                <h3 class="menu-card-title">${escapeHtml(item.name)}</h3>
                <p class="menu-card-desc">${escapeHtml(item.description)}</p>
              </div>
            </div>

            ${variantsHtml}

            <div class="menu-card-footer">
              <span class="menu-price">${formatMoney(activePrice)}</span>
              ${actionControlHtml}
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* --------------------------------------------------------------------------
     CART MATH & STICKY BAR / DRAWER SYNC
     -------------------------------------------------------------------------- */

  function adjustCartItem(itemId, variantId, delta) {
    const item = menuItems.find((m) => m.id === itemId);
    if (!item) return;

    let variant = null;
    if (Array.isArray(item.variants) && item.variants.length > 0) {
      variant =
        item.variants.find((v) => v.id === variantId) || getItemActiveVariant(item);
    }

    const resolvedVariantId = variant ? variant.id : null;
    const key = makeCartKey(item.id, resolvedVariantId);
    const unitPrice = Number(variant ? variant.price : item.price) || 0;
    const title = variant ? `${item.name} (${variant.label})` : item.name;

    const existing = state.cart.get(key);
    const nextQty = (existing ? existing.qty : 0) + delta;

    if (nextQty <= 0) {
      state.cart.delete(key);
    } else {
      state.cart.set(key, {
        key,
        itemId: item.id,
        variantId: resolvedVariantId,
        title,
        unitPrice,
        qty: nextQty
      });
    }

    renderMenuGrid();
    renderCartUI();
  }

  function getCartTotals() {
    let totalCount = 0;
    let subtotal = 0;
    state.cart.forEach((entry) => {
      totalCount += entry.qty;
      subtotal += entry.qty * entry.unitPrice;
    });
    return { totalCount, subtotal };
  }

  function renderCartUI() {
    const { totalCount, subtotal } = getCartTotals();

    // Update Sticky Bottom Bar
    if (els.stickyCartWrap && els.stickyCartSummary) {
      if (totalCount > 0) {
        const itemWord = totalCount === 1 ? "item" : "items";
        els.stickyCartSummary.textContent = `${totalCount} ${itemWord} · ${formatMoney(subtotal)}`;
        els.stickyCartWrap.classList.add("is-visible");
      } else {
        els.stickyCartWrap.classList.remove("is-visible");
        if (els.cartDrawer && els.cartDrawer.classList.contains("is-open")) {
          closeAllSheets();
        }
      }
    }

    // Update Cart Drawer List & Subtotal
    if (els.cartSubtotalAmount) {
      els.cartSubtotalAmount.textContent = formatMoney(subtotal);
    }

    if (els.cartItemsList) {
      if (totalCount === 0) {
        els.cartItemsList.innerHTML = "";
        return;
      }

      const rows = [];
      state.cart.forEach((entry) => {
        const lineTotal = entry.qty * entry.unitPrice;
        rows.push(`
          <div class="cart-item-row" data-cart-key="${escapeHtml(entry.key)}">
            <div class="cart-item-info">
              <p class="cart-item-name">${escapeHtml(entry.title)}</p>
              <p class="cart-item-price">
                ${entry.qty} x ${formatMoney(entry.unitPrice)} — ${formatMoney(lineTotal)}
              </p>
            </div>
            <div class="qty-stepper" aria-label="Adjust ${escapeHtml(entry.title)} quantity">
              <button
                type="button"
                class="qty-btn"
                data-action="drawer-decrement"
                data-item-id="${escapeHtml(entry.itemId)}"
                data-variant-id="${escapeHtml(entry.variantId || "")}"
                aria-label="Decrease ${escapeHtml(entry.title)}"
              >${ICONS.minus}</button>
              <span class="qty-value">${entry.qty}</span>
              <button
                type="button"
                class="qty-btn"
                data-action="drawer-increment"
                data-item-id="${escapeHtml(entry.itemId)}"
                data-variant-id="${escapeHtml(entry.variantId || "")}"
                aria-label="Increase ${escapeHtml(entry.title)}"
              >${ICONS.plus}</button>
            </div>
          </div>
        `);
      });
      els.cartItemsList.innerHTML = rows.join("");
    }
  }

  /* --------------------------------------------------------------------------
     DRAWER & MODAL CONTROLS
     -------------------------------------------------------------------------- */

  function resetSheetScroll(sheetEl) {
    if (!sheetEl) return;
    const bodyEl = sheetEl.querySelector(".sheet-body");
    const headerEl = sheetEl.querySelector(".sheet-header");
    if (bodyEl) bodyEl.scrollTop = 0;
    if (headerEl) headerEl.classList.remove("is-scrolled");
  }

  function openCartDrawer() {
    if (getCartTotals().totalCount === 0) return;
    closeReservationModal(false);
    resetSheetScroll(els.cartDrawer);
    els.backdrop.classList.add("is-open");
    els.cartDrawer.classList.add("is-open");
    els.cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("overlay-locked");
  }

  function openReservationModal() {
    closeCartDrawer(false);
    resetSheetScroll(els.resModal);
    els.backdrop.classList.add("is-open");
    els.resModal.classList.add("is-open");
    els.resModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("overlay-locked");
  }

  function closeCartDrawer(clearBackdrop = true) {
    els.cartDrawer.classList.remove("is-open");
    els.cartDrawer.setAttribute("aria-hidden", "true");
    if (clearBackdrop) {
      els.backdrop.classList.remove("is-open");
      document.body.classList.remove("overlay-locked");
    }
  }

  function closeReservationModal(clearBackdrop = true) {
    closeSeatingMenu();
    closeDatePopover();
    closeTimePopover();
    els.resModal.classList.remove("is-open");
    els.resModal.setAttribute("aria-hidden", "true");
    if (clearBackdrop) {
      els.backdrop.classList.remove("is-open");
      document.body.classList.remove("overlay-locked");
    }
  }

  /* --------------------------------------------------------------------------
     BESPOKE DATE CALENDAR & TIME SLOT PICKERS (OASIS HOURS 9 AM - 11 PM)
     -------------------------------------------------------------------------- */

  function toISODate(dt) {
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function getTodayISO() {
    return toISODate(new Date());
  }

  function addDaysISO(days) {
    const dt = new Date();
    dt.setDate(dt.getDate() + days);
    return toISODate(dt);
  }

  function getWeekendISO() {
    const dt = new Date();
    const day = dt.getDay(); // 0=Sun..6=Sat
    if (day === 6 || day === 0) return toISODate(dt);
    const daysUntilSat = 6 - day;
    dt.setDate(dt.getDate() + daysUntilSat);
    return toISODate(dt);
  }

  function formatCompactDate(isoDate) {
    if (!isoDate) return "Select Date";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(dt.getTime())) return isoDate;
    return dt.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
  }

  function updateQuickDateChips() {
    if (!els.resDatePopover || !els.resDate) return;
    const current = els.resDate.value;
    const todayIso = getTodayISO();
    const tomorrowIso = addDaysISO(1);
    const weekendIso = getWeekendISO();

    els.resDatePopover.querySelectorAll("[data-quick-date]").forEach((btn) => {
      const kind = btn.getAttribute("data-quick-date");
      const target =
        kind === "today" ? todayIso : kind === "tomorrow" ? tomorrowIso : weekendIso;
      btn.classList.toggle("is-active", current === target);
    });
  }

  function renderCalendar() {
    if (!els.calDaysGrid || !els.calMonthLabel) return;
    const year = state.calViewYear;
    const month = state.calViewMonth;
    const todayIso = getTodayISO();
    const selectedIso = els.resDate ? els.resDate.value : todayIso;

    const firstDay = new Date(year, month, 1);
    const monthTitle = firstDay.toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric"
    });
    els.calMonthLabel.textContent = monthTitle;

    // Disable previous month button if viewing current month or earlier
    const now = new Date();
    if (els.calPrevBtn) {
      els.calPrevBtn.disabled =
        year < now.getFullYear() ||
        (year === now.getFullYear() && month <= now.getMonth());
    }

    // Monday-first offset (Mon=0..Sun=6)
    const startWeekday = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push('<span class="cal-spacer" aria-hidden="true"></span>');
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const isPast = iso < todayIso;
      const isToday = iso === todayIso;
      const isSelected = iso === selectedIso;
      const classes = [
        "cal-day",
        isToday ? "is-today" : "",
        isSelected ? "is-selected" : ""
      ]
        .filter(Boolean)
        .join(" ");

      cells.push(`
        <button
          type="button"
          class="${classes}"
          data-cal-date="${iso}"
          ${isPast ? "disabled" : ""}
          aria-pressed="${isSelected ? "true" : "false"}"
        >${d}</button>
      `);
    }

    els.calDaysGrid.innerHTML = cells.join("");
    updateQuickDateChips();
  }

  function selectReservationDate(isoDate, shouldClose = true) {
    if (!isoDate) return;
    if (els.resDate) els.resDate.value = isoDate;
    if (els.resDateLabel) els.resDateLabel.textContent = formatCompactDate(isoDate);
    if (els.resDateTrigger) {
      els.resDateTrigger.classList.remove("is-invalid");
      els.resDateTrigger.removeAttribute("aria-invalid");
    }
    const parts = isoDate.split("-");
    if (parts.length === 3) {
      state.calViewYear = Number(parts[0]);
      state.calViewMonth = Number(parts[1]) - 1;
    }
    hideFormError(els.resFormError);
    renderCalendar();
    if (shouldClose) closeDatePopover();
  }

  function openDatePopover() {
    if (!els.resDatePopover || !els.resDateTrigger) return;
    closeTimePopover();
    closeSeatingMenu();
    renderCalendar();
    els.resDatePopover.hidden = false;
    els.resDateTrigger.classList.add("is-active-trigger");
    els.resDateTrigger.setAttribute("aria-expanded", "true");
    els.resDatePopover.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function closeDatePopover() {
    if (!els.resDatePopover || !els.resDateTrigger) return;
    els.resDatePopover.hidden = true;
    els.resDateTrigger.classList.remove("is-active-trigger");
    els.resDateTrigger.setAttribute("aria-expanded", "false");
  }

  const TIME_SLOT_GROUPS = [
    {
      label: "Morning & Brunch",
      slots: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"]
    },
    {
      label: "Lunch & Afternoon",
      slots: [
        "12:00", "12:30", "13:00", "13:30", "14:00",
        "14:30", "15:00", "15:30", "16:00", "16:30"
      ]
    },
    {
      label: "Happy Hour & Evening Lounge",
      slots: [
        "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
        "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"
      ]
    }
  ];

  function renderTimeSlots() {
    if (!els.timeSlotsContainer) return;
    const selectedTime = els.resTime ? els.resTime.value : "19:00";

    els.timeSlotsContainer.innerHTML = TIME_SLOT_GROUPS.map((group) => {
      const buttons = group.slots
        .map((t24) => {
          const isSelected = t24 === selectedTime;
          return `
            <button
              type="button"
              role="option"
              aria-selected="${isSelected ? "true" : "false"}"
              class="time-slot-btn ${isSelected ? "is-selected" : ""}"
              data-time-slot="${t24}"
            >${escapeHtml(formatHumanTime(t24))}</button>
          `;
        })
        .join("");

      return `
        <div>
          <div class="time-group-label">${escapeHtml(group.label)}</div>
          <div class="time-slot-grid">${buttons}</div>
        </div>
      `;
    }).join("");
  }

  function selectReservationTime(time24, shouldClose = true) {
    if (!time24) return;
    if (els.resTime) els.resTime.value = time24;
    if (els.resTimeLabel) els.resTimeLabel.textContent = formatHumanTime(time24);
    if (els.resTimeTrigger) {
      els.resTimeTrigger.classList.remove("is-invalid");
      els.resTimeTrigger.removeAttribute("aria-invalid");
    }
    hideFormError(els.resFormError);
    renderTimeSlots();
    if (shouldClose) closeTimePopover();
  }

  function openTimePopover() {
    if (!els.resTimePopover || !els.resTimeTrigger) return;
    closeDatePopover();
    closeSeatingMenu();
    renderTimeSlots();
    els.resTimePopover.hidden = false;
    els.resTimeTrigger.classList.add("is-active-trigger");
    els.resTimeTrigger.setAttribute("aria-expanded", "true");
    els.resTimePopover.scrollIntoView({ behavior: "smooth", block: "nearest" });
    const activeBtn = els.resTimePopover.querySelector(".time-slot-btn.is-selected");
    if (activeBtn) {
      activeBtn.scrollIntoView({ block: "nearest" });
    }
  }

  function closeTimePopover() {
    if (!els.resTimePopover || !els.resTimeTrigger) return;
    els.resTimePopover.hidden = true;
    els.resTimeTrigger.classList.remove("is-active-trigger");
    els.resTimeTrigger.setAttribute("aria-expanded", "false");
  }

  /* --------------------------------------------------------------------------
     BESPOKE SEATING TYPE DROPDOWN & GUESTS STEPPER
     -------------------------------------------------------------------------- */

  function renderSeatingMenu() {
    if (!els.resSeatingMenu) return;
    const currentVal = els.resSeating ? els.resSeating.value : "";

    els.resSeatingMenu.innerHTML = state.seatingOptions
      .map((opt, idx) => {
        const isSelected = opt.label === currentVal;
        const isHighlighted = idx === state.seatingHighlightIdx;
        return `
          <button
            type="button"
            role="option"
            aria-selected="${isSelected ? "true" : "false"}"
            class="custom-select-option ${isSelected ? "is-selected" : ""} ${isHighlighted ? "is-highlighted" : ""}"
            data-seating-idx="${idx}"
          >
            <span class="custom-select-option-copy">
              <span class="custom-select-option-title">${escapeHtml(opt.label)}</span>
              ${opt.note ? `<span class="custom-select-option-note">${escapeHtml(opt.note)}</span>` : ""}
            </span>
            <span class="custom-select-check">${ICONS.check}</span>
          </button>
        `;
      })
      .join("");
  }

  function openSeatingMenu() {
    if (!els.resSeatingMenu || !els.resSeatingTrigger || !els.seatingSelect) return;
    closeDatePopover();
    closeTimePopover();
    const currentVal = els.resSeating ? els.resSeating.value : "";
    const selectedIdx = state.seatingOptions.findIndex((o) => o.label === currentVal);
    state.seatingHighlightIdx = selectedIdx >= 0 ? selectedIdx : 0;
    renderSeatingMenu();
    els.resSeatingMenu.hidden = false;
    els.seatingSelect.classList.add("is-open");
    els.resSeatingTrigger.setAttribute("aria-expanded", "true");
    els.resSeatingMenu.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function closeSeatingMenu() {
    if (!els.resSeatingMenu || !els.resSeatingTrigger || !els.seatingSelect) return;
    els.resSeatingMenu.hidden = true;
    els.seatingSelect.classList.remove("is-open");
    els.resSeatingTrigger.setAttribute("aria-expanded", "false");
  }

  function selectSeatingType(label, shouldClose = true) {
    if (els.resSeating) els.resSeating.value = label;
    if (els.resSeatingLabel) els.resSeatingLabel.textContent = label;
    if (shouldClose) {
      closeSeatingMenu();
    }
    renderSeatingMenu();
  }

  function highlightSeatingOption(nextIdx) {
    if (!els.resSeatingMenu || state.seatingOptions.length === 0) return;
    const total = state.seatingOptions.length;
    state.seatingHighlightIdx = ((nextIdx % total) + total) % total;
    const nodes = els.resSeatingMenu.querySelectorAll("[data-seating-idx]");
    nodes.forEach((node, idx) => {
      node.classList.toggle("is-highlighted", idx === state.seatingHighlightIdx);
    });
  }

  function adjustGuests(delta) {
    if (!els.resGuests) return;
    const current = Number(els.resGuests.value) || 1;
    const next = Math.min(120, Math.max(1, current + delta));
    els.resGuests.value = String(next);
    els.resGuests.classList.remove("is-invalid");
    els.resGuests.removeAttribute("aria-invalid");
    hideFormError(els.resFormError);
  }

  function closeAllSheets() {
    closeCartDrawer(false);
    closeReservationModal(false);
    els.backdrop.classList.remove("is-open");
    document.body.classList.remove("overlay-locked");
  }

  function setFulfillment(mode) {
    state.fulfillment = mode === "delivery" ? "delivery" : "pickup";
    const isDelivery = state.fulfillment === "delivery";

    els.togglePickupBtn.classList.toggle("is-active", !isDelivery);
    els.togglePickupBtn.setAttribute("aria-checked", String(!isDelivery));

    els.toggleDeliveryBtn.classList.toggle("is-active", isDelivery);
    els.toggleDeliveryBtn.setAttribute("aria-checked", String(isDelivery));

    if (els.deliveryFeeNote) {
      els.deliveryFeeNote.hidden = !isDelivery;
    }
    els.deliveryLandmarkGroup.hidden = !isDelivery;
    if (els.deliveryNoteGroup) {
      els.deliveryNoteGroup.hidden = !isDelivery;
    }
    if (!isDelivery) {
      els.deliveryLandmarkInput.classList.remove("is-invalid");
      els.deliveryLandmarkInput.removeAttribute("aria-invalid");
      closeLandmarkDropdown();
    }
    hideFormError(els.orderFormError);
  }

  /* --------------------------------------------------------------------------
     LIVE TAMALE DELIVERY AREA / LANDMARK SEARCH + MY LOCATION GPS
     -------------------------------------------------------------------------- */

  function escapeRegExp(str) {
    return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightMatch(text, query) {
    const safeText = escapeHtml(text);
    const trimmed = String(query || "").trim();
    if (!trimmed) return safeText;
    const tokens = trimmed
      .split(/\s+/)
      .filter(Boolean)
      .map(escapeRegExp);
    if (tokens.length === 0) return safeText;
    const regex = new RegExp(`(${tokens.join("|")})`, "gi");
    return safeText.replace(regex, '<mark class="landmark-match">$1</mark>');
  }

  function filterDeliveryAreas(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) {
      return deliveryAreas.slice(0, 8);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return deliveryAreas
      .map((item) => {
        const haystack = `${item.area} ${item.landmark} ${item.zone}`.toLowerCase();
        const matchesAll = tokens.every((t) => haystack.includes(t));
        if (!matchesAll) return null;
        const startsArea = item.area.toLowerCase().startsWith(q) ? 2 : 0;
        const inArea = item.area.toLowerCase().includes(q) ? 1 : 0;
        return { item, score: startsArea + inArea };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((entry) => entry.item);
  }

  function updateLandmarkClearButton() {
    if (!els.landmarkClearBtn || !els.deliveryLandmarkInput) return;
    els.landmarkClearBtn.hidden = els.deliveryLandmarkInput.value.length === 0;
  }

  function setLandmarkHint(text, mode = "default") {
    if (!els.landmarkHint) return;
    els.landmarkHint.classList.toggle("is-selected", mode === "selected");
    els.landmarkHint.classList.toggle("is-error", mode === "error");

    if (mode === "error") {
      els.landmarkHint.setAttribute("role", "alert");
      els.landmarkHint.innerHTML = `${ICONS.alert}<span>${escapeHtml(text)}</span>`;
    } else if (mode === "selected") {
      els.landmarkHint.removeAttribute("role");
      els.landmarkHint.innerHTML = `${ICONS.check}<span>${escapeHtml(text)}</span>`;
    } else {
      els.landmarkHint.removeAttribute("role");
      els.landmarkHint.innerHTML = `<span>${escapeHtml(text)}</span>`;
    }
  }

  function closeLandmarkDropdown() {
    if (!els.landmarkSuggestions || !els.deliveryLandmarkInput) return;
    els.landmarkSuggestions.hidden = true;
    els.deliveryLandmarkInput.setAttribute("aria-expanded", "false");
    state.landmarkHighlightIdx = -1;
  }

  function selectLandmarkValue(value, isPreset = false, coords = null) {
    if (!els.deliveryLandmarkInput) return;
    els.deliveryLandmarkInput.value = value;
    els.deliveryLandmarkInput.classList.remove("is-invalid");
    els.deliveryLandmarkInput.removeAttribute("aria-invalid");
    state.deliveryCoords = coords;
    if (els.deliveryLocateBtn) {
      els.deliveryLocateBtn.classList.toggle("is-located", Boolean(coords));
    }
    hideFormError(els.orderFormError);
    updateLandmarkClearButton();
    closeLandmarkDropdown();

    if (coords) {
      setLandmarkHint(
        "Live GPS pin detected — add an optional gate or rider note below.",
        "selected"
      );
    } else if (isPreset) {
      setLandmarkHint(
        "Delivery area selected — add an optional gate or rider note below.",
        "selected"
      );
    } else {
      setLandmarkHint(
        "Custom Tamale landmark set — add an optional gate or rider note below.",
        "selected"
      );
    }
  }

  function renderLandmarkSuggestions(query) {
    if (!els.landmarkSuggestions || !els.deliveryLandmarkInput) return;
    const trimmed = String(query || "").trim();
    const matches = filterDeliveryAreas(trimmed);
    const options = matches.map((entry) => ({
      value: `${entry.area} (${entry.landmark})`,
      area: entry.area,
      landmark: entry.landmark,
      zone: entry.zone,
      isCustom: false
    }));

    if (
      trimmed.length >= 2 &&
      !options.some((o) => o.value.toLowerCase() === trimmed.toLowerCase())
    ) {
      options.push({
        value: trimmed,
        area: `Use "${trimmed}"`,
        landmark: "Custom Tamale delivery location",
        zone: "Custom",
        isCustom: true
      });
    }

    state.landmarkMatches = options;
    state.landmarkHighlightIdx = options.length > 0 && trimmed.length > 0 ? 0 : -1;

    const headerLabel = trimmed
      ? matches.length > 0
        ? `Matching Tamale Areas (${matches.length})`
        : "No preset match — use custom landmark"
      : "Popular Tamale Delivery Areas";

    const rowsHtml = options
      .map((opt, idx) => {
        const isHighlighted = idx === state.landmarkHighlightIdx;
        const areaHtml = opt.isCustom
          ? escapeHtml(opt.area)
          : highlightMatch(opt.area, trimmed);
        const subHtml = opt.isCustom
          ? escapeHtml(opt.landmark)
          : highlightMatch(opt.landmark, trimmed);
        return `
          <button
            type="button"
            role="option"
            aria-selected="${isHighlighted ? "true" : "false"}"
            class="landmark-option ${opt.isCustom ? "landmark-option-custom" : ""} ${isHighlighted ? "is-highlighted" : ""}"
            data-landmark-idx="${idx}"
          >
            <span class="landmark-option-main">
              <span class="landmark-option-area">${areaHtml}</span>
              <span class="landmark-option-sub">${subHtml}</span>
            </span>
            <span class="landmark-option-zone">${escapeHtml(opt.zone)}</span>
          </button>
        `;
      })
      .join("");

    els.landmarkSuggestions.innerHTML = `
      <div class="landmark-dropdown-label">${escapeHtml(headerLabel)}</div>
      ${rowsHtml}
    `;
    els.landmarkSuggestions.hidden = false;
    els.deliveryLandmarkInput.setAttribute("aria-expanded", "true");
  }

  function highlightLandmarkOption(nextIdx) {
    if (!els.landmarkSuggestions || state.landmarkMatches.length === 0) return;
    const total = state.landmarkMatches.length;
    state.landmarkHighlightIdx = ((nextIdx % total) + total) % total;

    const optionNodes = els.landmarkSuggestions.querySelectorAll("[data-landmark-idx]");
    optionNodes.forEach((node, idx) => {
      const active = idx === state.landmarkHighlightIdx;
      node.classList.toggle("is-highlighted", active);
      node.setAttribute("aria-selected", String(active));
      if (active) {
        node.scrollIntoView({ block: "nearest" });
      }
    });
  }

  async function handleDeliveryLocate() {
    if (!els.deliveryLocateBtn) return;
    els.deliveryLocateBtn.disabled = true;
    els.deliveryLocateBtn.classList.add("is-loading");
    if (els.deliveryLocateLabel) els.deliveryLocateLabel.textContent = "Locating...";
    setLandmarkHint("Detecting your current GPS location...", "default");
    closeLandmarkDropdown();

    try {
      const coords = await requestUserCoordinates();
      const placeName = await reverseGeocodeCoords(coords.lat, coords.lng);
      const formattedValue = placeName
        ? `${placeName} (GPS: ${coords.lat}, ${coords.lng})`
        : `My GPS Location (${coords.lat}, ${coords.lng})`;
      selectLandmarkValue(formattedValue, false, coords);
    } catch (err) {
      state.deliveryCoords = null;
      els.deliveryLocateBtn.classList.remove("is-located");
      setLandmarkHint(err.message || "Could not detect your location.", "error");
    } finally {
      els.deliveryLocateBtn.disabled = false;
      els.deliveryLocateBtn.classList.remove("is-loading");
      if (els.deliveryLocateLabel) els.deliveryLocateLabel.textContent = "My Location";
    }
  }

  /* --------------------------------------------------------------------------
     FOOTER MAP MY LOCATION + SCROLL-SAFE EXPLORE TOGGLE
     -------------------------------------------------------------------------- */

  function setMapInteractive(enabled) {
    const viewport = document.getElementById("map-viewport");
    const btn = document.getElementById("map-interact-btn");
    const label = document.getElementById("map-interact-label");
    if (!viewport || !btn) return;
    viewport.classList.toggle("is-interactive", enabled);
    btn.setAttribute("aria-pressed", String(enabled));
    if (label) {
      label.textContent = enabled ? "Lock Map" : "Explore Map";
    }
  }

  function setMapLocationStatus(text, mode = "ok", showReset = false) {
    if (!els.mapLocationStatus || !els.mapLocationStatusText) return;
    els.mapLocationStatus.hidden = false;
    els.mapLocationStatus.classList.toggle("is-error", mode === "error");
    els.mapLocationStatus.setAttribute("role", mode === "error" ? "alert" : "status");

    const icon = mode === "error" ? ICONS.alert : ICONS.pin;
    els.mapLocationStatusText.innerHTML = `${icon}<span>${escapeHtml(text)}</span>`;
    if (els.mapResetBtn) {
      els.mapResetBtn.hidden = !showReset;
    }
  }

  function resetMapToOasis() {
    if (business.map && els.directionsBtn && business.map.directionsUrl) {
      els.directionsBtn.href = business.map.directionsUrl;
    }
    if (els.directionsLabel) els.directionsLabel.textContent = "Get Directions";
    if (els.mapLocateBtn) els.mapLocateBtn.classList.remove("is-located");
    if (els.mapLocationStatus) els.mapLocationStatus.hidden = true;
  }

  async function handleMapLocate() {
    if (!els.mapLocateBtn) return;
    els.mapLocateBtn.disabled = true;
    els.mapLocateBtn.classList.add("is-loading");
    if (els.mapLocateLabel) els.mapLocateLabel.textContent = "Locating...";

    try {
      const coords = await requestUserCoordinates();
      const placeName = await reverseGeocodeCoords(coords.lat, coords.lng);
      const destQuery = encodeURIComponent(
        "Oasis Lounge Bar & Restaurant, 846 Rice City, Gumani, Tamale"
      );
      const originStr = `${coords.lat},${coords.lng}`;

      if (els.directionsBtn) {
        els.directionsBtn.href = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
          originStr
        )}&destination=${destQuery}&travelmode=driving`;
      }
      if (els.directionsLabel) {
        els.directionsLabel.textContent = "Directions from You";
      }

      els.mapLocateBtn.classList.add("is-located");
      const summary = placeName
        ? `Your location: ${placeName} — tap "Directions from You" to navigate.`
        : `GPS detected (${coords.lat}, ${coords.lng}) — tap "Directions from You" to navigate.`;
      setMapLocationStatus(summary, "ok", true);
    } catch (err) {
      els.mapLocateBtn.classList.remove("is-located");
      setMapLocationStatus(err.message || "Unable to access your current location.", "error", false);
    } finally {
      els.mapLocateBtn.disabled = false;
      els.mapLocateBtn.classList.remove("is-loading");
      if (els.mapLocateLabel) els.mapLocateLabel.textContent = "My Location";
    }
  }

  function showFormError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function hideFormError(el) {
    if (!el) return;
    el.textContent = "";
    el.hidden = true;
  }

  function flagInvalidField(inputEl, errorEl, message) {
    if (inputEl) {
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
      inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
      inputEl.focus();
    }
    showFormError(errorEl, message);
  }

  /* --------------------------------------------------------------------------
     WHATSAPP MESSAGE & URL BUILDERS (STRICTLY PLAIN TEXT, ZERO EMOJIS)
     -------------------------------------------------------------------------- */

  function buildOrderWhatsAppMessage(customerName, landmark, deliveryNote = "") {
    const { subtotal } = getCartTotals();
    const greetingTarget = business.greetingName || business.fullName || "Oasis Lounge";
    const itemLines = [];

    state.cart.forEach((entry) => {
      const lineTotal = entry.qty * entry.unitPrice;
      itemLines.push(`- ${entry.qty}x ${entry.title} — ${formatMoney(lineTotal)}`);
    });

    const typeLine =
      state.fulfillment === "delivery"
        ? `*Type:* Delivery — ${landmark}`
        : `*Type:* ${business.fulfillment?.pickupLabel || "Pickup at Rice City"}`;

    const lines = [
      `*New Order — ${greetingTarget}*`,
      "",
      ...itemLines,
      "",
      `*Subtotal: ${formatMoney(subtotal)}*`,
      typeLine
    ];

    if (state.fulfillment === "delivery" && deliveryNote) {
      lines.push(`*Delivery Note:* ${deliveryNote}`);
    }

    if (state.fulfillment === "delivery" && state.deliveryCoords) {
      const { lat, lng } = state.deliveryCoords;
      lines.push(`*Map Pin:* https://maps.google.com/?q=${lat},${lng}`);
    }

    lines.push(`*Name:* ${customerName}`);
    return lines.join("\n");
  }

  function formatHumanDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(dt.getTime())) return isoDate;
    return dt.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function formatHumanTime(time24) {
    if (!time24 || !time24.includes(":")) return time24;
    const [hStr, mStr] = time24.split(":");
    let h = Number(hStr);
    if (Number.isNaN(h)) return time24;
    const suffix = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${mStr} ${suffix}`;
  }

  function buildReservationWhatsAppMessage({ name, date, time, guests, seating }) {
    const greetingTarget = business.greetingName || business.fullName || "Oasis Lounge";
    const lines = [
      `*Table / Private Dining Booking — ${greetingTarget}*`,
      "",
      `- *Seating:* ${seating}`,
      `- *Date:* ${formatHumanDate(date)}`,
      `- *Time:* ${formatHumanTime(time)}`,
      `- *Guests:* ${guests}`,
      "",
      `*Name:* ${name}`
    ];

    return lines.join("\n");
  }

  function buildWhatsAppUrl(message) {
    const phone = getActiveWhatsAppNumber();
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  /* --------------------------------------------------------------------------
     EVENT LISTENERS
     -------------------------------------------------------------------------- */

  function bindEvents() {
    // Category Filter Clicks
    els.categoryBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category-id]");
      if (!btn) return;
      state.activeCategory = btn.getAttribute("data-category-id") || "all";
      renderCategories();
      renderMenuGrid();
    });

    // Menu Grid Variant Selection & Stepper Clicks
    els.menuGrid.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;

      const action = target.getAttribute("data-action");
      const itemId = target.getAttribute("data-item-id");
      const variantId = target.getAttribute("data-variant-id") || null;

      if (action === "select-variant" && itemId && variantId) {
        state.selectedVariants[itemId] = variantId;
        renderMenuGrid();
      } else if (action === "increment" && itemId) {
        adjustCartItem(itemId, variantId, 1);
      } else if (action === "decrement" && itemId) {
        adjustCartItem(itemId, variantId, -1);
      }
    });

    // Cart Drawer Item Steppers
    els.cartItemsList.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const action = target.getAttribute("data-action");
      const itemId = target.getAttribute("data-item-id");
      const variantId = target.getAttribute("data-variant-id") || null;

      if (action === "drawer-increment" && itemId) {
        adjustCartItem(itemId, variantId, 1);
      } else if (action === "drawer-decrement" && itemId) {
        adjustCartItem(itemId, variantId, -1);
      }
    });

    // Open / Close Drawers & Modals
    els.stickyCartBtn.addEventListener("click", openCartDrawer);
    els.closeCartBtn.addEventListener("click", () => closeCartDrawer(true));

    els.heroBookCta.addEventListener("click", openReservationModal);
    if (els.sectionBookCta) {
      els.sectionBookCta.addEventListener("click", openReservationModal);
    }
    els.closeResBtn.addEventListener("click", () => closeReservationModal(true));

    // Elevate fixed sheet header cleanly when body scrolls underneath it
    [els.cartDrawer, els.resModal].forEach((sheetEl) => {
      if (!sheetEl) return;
      const bodyEl = sheetEl.querySelector(".sheet-body");
      const headerEl = sheetEl.querySelector(".sheet-header");
      if (!bodyEl || !headerEl) return;
      bodyEl.addEventListener(
        "scroll",
        () => {
          headerEl.classList.toggle("is-scrolled", bodyEl.scrollTop > 4);
        },
        { passive: true }
      );
    });

    els.backdrop.addEventListener("click", closeAllSheets);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (els.resDatePopover && !els.resDatePopover.hidden) {
          closeDatePopover();
          if (els.resDateTrigger) els.resDateTrigger.focus();
          return;
        }
        if (els.resTimePopover && !els.resTimePopover.hidden) {
          closeTimePopover();
          if (els.resTimeTrigger) els.resTimeTrigger.focus();
          return;
        }
        if (els.resSeatingMenu && !els.resSeatingMenu.hidden) {
          closeSeatingMenu();
          if (els.resSeatingTrigger) els.resSeatingTrigger.focus();
          return;
        }
        if (els.landmarkSuggestions && !els.landmarkSuggestions.hidden) {
          closeLandmarkDropdown();
          return;
        }
        closeAllSheets();
      }
    });

    // Bespoke Date Calendar & Time Slot Pickers
    if (els.resDateTrigger && els.resDatePopover) {
      els.resDateTrigger.addEventListener("click", () => {
        if (els.resDatePopover.hidden) {
          openDatePopover();
        } else {
          closeDatePopover();
        }
      });

      if (els.calPrevBtn) {
        els.calPrevBtn.addEventListener("click", () => {
          const now = new Date();
          let nextMonth = state.calViewMonth - 1;
          let nextYear = state.calViewYear;
          if (nextMonth < 0) {
            nextMonth = 11;
            nextYear -= 1;
          }
          if (
            nextYear < now.getFullYear() ||
            (nextYear === now.getFullYear() && nextMonth < now.getMonth())
          ) {
            return;
          }
          state.calViewYear = nextYear;
          state.calViewMonth = nextMonth;
          renderCalendar();
        });
      }

      if (els.calNextBtn) {
        els.calNextBtn.addEventListener("click", () => {
          let nextMonth = state.calViewMonth + 1;
          let nextYear = state.calViewYear;
          if (nextMonth > 11) {
            nextMonth = 0;
            nextYear += 1;
          }
          state.calViewYear = nextYear;
          state.calViewMonth = nextMonth;
          renderCalendar();
        });
      }

      els.resDatePopover.addEventListener("click", (e) => {
        const quickBtn = e.target.closest("[data-quick-date]");
        if (quickBtn) {
          const preset = quickBtn.getAttribute("data-quick-date");
          let targetIso = getTodayISO();
          if (preset === "tomorrow") {
            targetIso = addDaysISO(1);
          } else if (preset === "weekend") {
            targetIso = getWeekendISO();
          }
          selectReservationDate(targetIso, true);
          els.resDateTrigger.focus();
          return;
        }

        const dayBtn = e.target.closest("[data-cal-date]");
        if (dayBtn && !dayBtn.disabled) {
          const iso = dayBtn.getAttribute("data-cal-date");
          if (iso) {
            selectReservationDate(iso, true);
            els.resDateTrigger.focus();
          }
        }
      });
    }

    if (els.resTimeTrigger && els.resTimePopover) {
      els.resTimeTrigger.addEventListener("click", () => {
        if (els.resTimePopover.hidden) {
          openTimePopover();
        } else {
          closeTimePopover();
        }
      });

      els.resTimePopover.addEventListener("click", (e) => {
        const slotBtn = e.target.closest("[data-time-slot]");
        if (!slotBtn) return;
        const slot = slotBtn.getAttribute("data-time-slot");
        if (slot) {
          selectReservationTime(slot, true);
          els.resTimeTrigger.focus();
        }
      });
    }

    document.addEventListener("click", (e) => {
      if (els.datetimePickerBlock && !els.datetimePickerBlock.contains(e.target)) {
        if (els.resDatePopover && !els.resDatePopover.hidden) {
          closeDatePopover();
        }
        if (els.resTimePopover && !els.resTimePopover.hidden) {
          closeTimePopover();
        }
      }
    });

    // Guests Stepper Controls
    if (els.resGuestsDec) {
      els.resGuestsDec.addEventListener("click", () => adjustGuests(-1));
    }
    if (els.resGuestsInc) {
      els.resGuestsInc.addEventListener("click", () => adjustGuests(1));
    }

    // Bespoke Seating Type Dropdown
    if (els.resSeatingTrigger && els.resSeatingMenu) {
      els.resSeatingTrigger.addEventListener("click", () => {
        if (els.resSeatingMenu.hidden) {
          openSeatingMenu();
        } else {
          closeSeatingMenu();
        }
      });

      els.resSeatingTrigger.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          if (els.resSeatingMenu.hidden) {
            openSeatingMenu();
          } else {
            highlightSeatingOption(state.seatingHighlightIdx + 1);
          }
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (els.resSeatingMenu.hidden) {
            openSeatingMenu();
          } else {
            highlightSeatingOption(state.seatingHighlightIdx - 1);
          }
        } else if (e.key === "Enter" || e.key === " ") {
          if (!els.resSeatingMenu.hidden) {
            e.preventDefault();
            const picked = state.seatingOptions[state.seatingHighlightIdx];
            if (picked) {
              selectSeatingType(picked.label, true);
              els.resSeatingTrigger.focus();
            }
          }
        }
      });

      els.resSeatingMenu.addEventListener("click", (e) => {
        const optBtn = e.target.closest("[data-seating-idx]");
        if (!optBtn) return;
        const idx = Number(optBtn.getAttribute("data-seating-idx"));
        const picked = state.seatingOptions[idx];
        if (picked) {
          selectSeatingType(picked.label, true);
          els.resSeatingTrigger.focus();
        }
      });

      document.addEventListener("click", (e) => {
        if (
          els.seatingSelect &&
          !els.seatingSelect.contains(e.target) &&
          !els.resSeatingMenu.hidden
        ) {
          closeSeatingMenu();
        }
      });
    }

    // Fulfillment Toggle
    els.togglePickupBtn.addEventListener("click", () => setFulfillment("pickup"));
    els.toggleDeliveryBtn.addEventListener("click", () => setFulfillment("delivery"));

    // My Location GPS Controls (Delivery Box + Footer Map)
    if (els.deliveryLocateBtn) {
      els.deliveryLocateBtn.addEventListener("click", handleDeliveryLocate);
    }
    if (els.mapLocateBtn) {
      els.mapLocateBtn.addEventListener("click", handleMapLocate);
    }
    if (els.mapResetBtn) {
      els.mapResetBtn.addEventListener("click", resetMapToOasis);
    }

    // Scroll-safe Map Explore / Lock toggle
    const mapInteractBtn = document.getElementById("map-interact-btn");
    const mapViewport = document.getElementById("map-viewport");
    if (mapInteractBtn && mapViewport) {
      mapInteractBtn.addEventListener("click", () => {
        const isActive = mapViewport.classList.contains("is-interactive");
        setMapInteractive(!isActive);
      });
      document.addEventListener("click", (e) => {
        if (
          mapViewport.classList.contains("is-interactive") &&
          !mapViewport.contains(e.target)
        ) {
          setMapInteractive(false);
        }
      });
    }

    // Live Tamale Delivery Area / Landmark Search Bar
    if (els.deliveryLandmarkInput && els.landmarkSuggestions) {
      els.deliveryLandmarkInput.addEventListener("focus", () => {
        if (state.fulfillment === "delivery") {
          renderLandmarkSuggestions(els.deliveryLandmarkInput.value);
          updateLandmarkClearButton();
        }
      });

      els.deliveryLandmarkInput.addEventListener("input", () => {
        state.deliveryCoords = null;
        if (els.deliveryLocateBtn) els.deliveryLocateBtn.classList.remove("is-located");
        updateLandmarkClearButton();
        setLandmarkHint(
          "Pick a Tamale area, tap My Location, or type your area — add gate details below.",
          "default"
        );
        renderLandmarkSuggestions(els.deliveryLandmarkInput.value);
      });

      els.deliveryLandmarkInput.addEventListener("keydown", (e) => {
        if (els.landmarkSuggestions.hidden) {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            renderLandmarkSuggestions(els.deliveryLandmarkInput.value);
          }
          return;
        }

        if (e.key === "ArrowDown") {
          e.preventDefault();
          highlightLandmarkOption(state.landmarkHighlightIdx + 1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          highlightLandmarkOption(state.landmarkHighlightIdx - 1);
        } else if (e.key === "Enter" && state.landmarkHighlightIdx >= 0) {
          const picked = state.landmarkMatches[state.landmarkHighlightIdx];
          if (picked) {
            e.preventDefault();
            selectLandmarkValue(picked.value, !picked.isCustom, null);
          }
        }
      });

      els.landmarkSuggestions.addEventListener("mousedown", (e) => {
        e.preventDefault();
      });

      els.landmarkSuggestions.addEventListener("click", (e) => {
        const optBtn = e.target.closest("[data-landmark-idx]");
        if (!optBtn) return;
        const idx = Number(optBtn.getAttribute("data-landmark-idx"));
        const picked = state.landmarkMatches[idx];
        if (picked) {
          selectLandmarkValue(picked.value, !picked.isCustom, null);
        }
      });

      document.addEventListener("click", (e) => {
        if (
          els.landmarkCombobox &&
          !els.landmarkCombobox.contains(e.target) &&
          !els.landmarkSuggestions.hidden
        ) {
          closeLandmarkDropdown();
        }
      });
    }

    if (els.landmarkClearBtn && els.deliveryLandmarkInput) {
      els.landmarkClearBtn.addEventListener("click", () => {
        els.deliveryLandmarkInput.value = "";
        state.deliveryCoords = null;
        if (els.deliveryLocateBtn) els.deliveryLocateBtn.classList.remove("is-located");
        updateLandmarkClearButton();
        setLandmarkHint(
          "Pick a Tamale area, tap My Location, or type your area — add gate details below.",
          "default"
        );
        renderLandmarkSuggestions("");
        els.deliveryLandmarkInput.focus();
      });
    }

    // Clear input invalid highlights on typing
    [
      els.customerNameInput,
      els.deliveryLandmarkInput,
      els.deliveryNoteInput,
      els.resName,
      els.resGuests
    ].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        hideFormError(els.orderFormError);
        hideFormError(els.resFormError);
      });
    });

    // Submit Order -> WhatsApp
    els.orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideFormError(els.orderFormError);

      if (getCartTotals().totalCount === 0) {
        showFormError(els.orderFormError, "Please add at least one dish to your order.");
        return;
      }

      const customerName = els.customerNameInput.value.trim();
      const landmark = els.deliveryLandmarkInput.value.trim();
      const deliveryNote = els.deliveryNoteInput ? els.deliveryNoteInput.value.trim() : "";

      if (!customerName) {
        flagInvalidField(
          els.customerNameInput,
          els.orderFormError,
          "Please enter your name so the kitchen can label your order."
        );
        return;
      }

      if (state.fulfillment === "delivery" && !landmark) {
        flagInvalidField(
          els.deliveryLandmarkInput,
          els.orderFormError,
          "Please select or detect your Tamale delivery location."
        );
        return;
      }

      const message = buildOrderWhatsAppMessage(customerName, landmark, deliveryNote);
      const waUrl = buildWhatsAppUrl(message);
      els.orderForm.setAttribute("data-last-wa-url", waUrl);
      openWhatsAppUrl(waUrl);
    });

    // Submit Table / Private Dining Reservation -> WhatsApp
    els.resForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideFormError(els.resFormError);

      const name = els.resName.value.trim();
      const date = els.resDate.value.trim();
      const time = els.resTime.value.trim();
      const guestsNum = Number(els.resGuests.value);
      const seating = els.resSeating.value;

      if (!name) {
        flagInvalidField(
          els.resName,
          els.resFormError,
          "Please enter your name for the reservation."
        );
        return;
      }

      if (!date) {
        flagInvalidField(
          els.resDateTrigger,
          els.resFormError,
          "Please select a reservation date."
        );
        return;
      }

      if (!time) {
        flagInvalidField(
          els.resTimeTrigger,
          els.resFormError,
          "Please select your arrival time."
        );
        return;
      }

      if (!guestsNum || guestsNum < 1) {
        flagInvalidField(
          els.resGuests,
          els.resFormError,
          "Please enter at least 1 guest."
        );
        return;
      }

      const message = buildReservationWhatsAppMessage({
        name,
        date,
        time,
        guests: guestsNum,
        seating
      });
      const waUrl = buildWhatsAppUrl(message);
      els.resForm.setAttribute("data-last-wa-url", waUrl);
      openWhatsAppUrl(waUrl);
    });
  }

  /* --------------------------------------------------------------------------
     BOOT
     -------------------------------------------------------------------------- */

  hydrateBusinessDetails();
  setFulfillment("pickup");
  updateLiveStatusBadge();
  setInterval(updateLiveStatusBadge, 60 * 1000);
  renderCategories();
  renderMenuGrid();
  renderCartUI();
  bindEvents();
})();
