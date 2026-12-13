(function () {
  'use strict';
  var KEY = 'arngren-cart-v1';
  function readCart() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch (_) { return []; }
  }
  function writeCart(cart) {
    localStorage.setItem(KEY, JSON.stringify(cart));
    updateBadges(cart);
  }
  function quantity(cart) {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }
  function updateBadges(cart) {
    var count = String(quantity(cart));
    document.querySelectorAll('#cart-count-badge, #header-cart-badge').forEach(function (el) {
      el.textContent = count;
    });
    document.querySelectorAll('a[href*="ShoppingCart.html"]').forEach(function (link) {
      var total = quantity(cart);
      link.setAttribute('aria-label', total + (total === 1 ? ' item in shopping cart' : ' items in shopping cart'));
    });
  }
  function canonicalName(name) {
    return String(name || '').replace(/\\bfolding\\b/gi, '').replace(/\\s+/g, ' ').trim();
  }
  function addItem(product, qty) {
    var cart = readCart();
    var name = canonicalName(product.name);
    var existing = cart.find(function (item) { return canonicalName(item.name).toLowerCase() === name.toLowerCase(); });
    if (existing) existing.qty += qty;
    else cart.push({ name: name, price: product.price, image: product.image || '', qty: qty });
    writeCart(cart);
  }
  function money(value) { return '$' + Number(value || 0).toFixed(2); }
  function productFromButton(button) {
    var card = button.closest('article');
    if (!card) return null;
    var name = card.getAttribute('data-name');
    var price = Number(card.getAttribute('data-price'));
    if (!name) {
      var heading = card.querySelector('h3, h2');
      name = heading ? heading.textContent.trim() : '';
    }
    if (!price) {
      var priceNode = card.querySelector('.text-light-primary.tabular-nums') || card.querySelector('.tabular-nums');
      var match = priceNode && priceNode.textContent.match(/[0-9]+(?:,[0-9]{3})*(?:\.[0-9]{2})?/);
      price = match ? Number(match[0].replace(/,/g, '')) : 0;
    }
    var img = card.querySelector('img');
    return name && price > 0 ? { name: name, price: price, image: img && img.src && img.src.length < 200000 ? img.src : '' } : null;
  }
  function renderCart() {
    var list = document.getElementById('cart-list');
    if (!list) return;
    var cart = readCart();
    list.replaceChildren();
    if (!cart.length) {
      var empty = document.createElement('p');
      empty.className = 'rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg text-body-md text-light-on-surface-variant';
      empty.textContent = 'Your cart is empty. Browse the catalogue to add products.';
      list.appendChild(empty);
    }
    cart.forEach(function (item, index) {
      var article = document.createElement('article');
      article.className = 'cart-item bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center gap-gutter-md';
      var imageWrap = document.createElement('div');
      imageWrap.className = 'w-24 h-24 rounded bg-light-surface-container-low overflow-hidden shrink-0';
      if (item.image) {
        var image = document.createElement('img');
        image.src = item.image;
        image.alt = item.name;
        image.className = 'w-full h-full object-cover';
        imageWrap.appendChild(image);
      }
      var info = document.createElement('div');
      info.className = 'flex-1 flex flex-col gap-1';
      var title = document.createElement('h2');
      title.className = 'font-title text-title-md text-light-on-surface';
      title.textContent = item.name;
      var unit = document.createElement('span');
      unit.className = 'text-body-md text-light-primary';
      unit.textContent = money(item.price) + ' each';
      info.append(title, unit);
      var controls = document.createElement('div');
      controls.className = 'flex items-center justify-between sm:justify-end gap-gutter-md';
      var dec = document.createElement('button');
      dec.type = 'button'; dec.textContent = '−'; dec.setAttribute('aria-label', 'Decrease quantity');
      dec.className = 'w-9 h-9 border rounded';
      var qty = document.createElement('span');
      qty.className = 'w-8 text-center item-qty'; qty.textContent = String(item.qty);
      var inc = document.createElement('button');
      inc.type = 'button'; inc.textContent = '+'; inc.setAttribute('aria-label', 'Increase quantity');
      inc.className = 'w-9 h-9 border rounded';
      var total = document.createElement('span');
      total.className = 'font-title text-title-lg text-light-primary min-w-[90px] text-right';
      total.textContent = money(item.price * item.qty);
      var remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Remove'; remove.className = 'px-2 py-1 text-light-error';
      function change(delta) {
        var next = readCart();
        if (!next[index]) return;
        next[index].qty += delta;
        if (next[index].qty <= 0) next.splice(index, 1);
        writeCart(next); renderCart();
      }
      dec.addEventListener('click', function () { change(-1); });
      inc.addEventListener('click', function () { change(1); });
      remove.addEventListener('click', function () {
        var next = readCart(); next.splice(index, 1); writeCart(next); renderCart();
      });
      controls.append(dec, qty, inc, total, remove);
      article.append(imageWrap, info, controls);
      list.appendChild(article);
    });
    var subtotal = cart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    var countLabel = document.getElementById('cart-items-count');
    var subtotalLabel = document.getElementById('summary-subtotal');
    var totalLabel = document.getElementById('summary-total');
    if (countLabel) countLabel.textContent = quantity(cart) + (quantity(cart) === 1 ? ' item' : ' items');
    if (subtotalLabel) subtotalLabel.textContent = money(subtotal);
    if (totalLabel) totalLabel.textContent = money(subtotal);
    updateBadges(cart);
  }
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('.add-cart-btn, #add-to-cart-detail');
    if (button) {
      event.preventDefault();
      event.stopImmediatePropagation();
      var product;
      var qty = 1;
      if (button.id === 'add-to-cart-detail') {
        var heading = document.querySelector('main h1');
        var mainText = document.querySelector('main') ? document.querySelector('main').innerText : '';
        var match = mainText.match(/\$([0-9]+(?:,[0-9]{3})*(?:\.[0-9]{2})?)/);
        var image = document.querySelector('main img');
        var qtyNode = document.getElementById('qty-val');
        qty = Math.max(1, Number(qtyNode ? qtyNode.textContent : 1));
        product = heading && match ? { name: heading.textContent.trim(), price: Number(match[1].replace(/,/g, '')), image: image && image.src && image.src.length < 200000 ? image.src : '' } : null;
      } else product = productFromButton(button);
      if (product) {
        addItem(product, qty);
        var label = button.querySelector('span[data-design-text-token]') || button;
        var previous = label.textContent;
        label.textContent = 'Added to Cart';
        window.setTimeout(function () { label.textContent = previous; }, 1100);
      }
      return;
    }
    var checkout = event.target.closest && event.target.closest('button');
    if (checkout && /Proceed to Checkout/i.test(checkout.textContent)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      var status = document.getElementById('checkout-status');
      if (!status) {
        status = document.createElement('p');
        status.id = 'checkout-status';
        status.setAttribute('role', 'status');
        status.className = 'mt-3 rounded bg-light-warning-container p-3 text-body-sm text-light-on-surface';
        checkout.insertAdjacentElement('afterend', status);
      }
      status.textContent = 'Checkout is not connected to a payment or order service yet. Your cart is saved on this device.';
    }
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    updateBadges(readCart());
    renderCart();
  });
})();