/* ═══════════════════════════════════════════════
   VELOCE — history.js
   Order history: fetch, display, modal
   ═══════════════════════════════════════════════ */

'use strict';

const API = 'http://localhost:5000/api';

const MODEL_MAP = {
  sf90: 'ferrari', roma: 'ferrari2', huracan: 'lambo',
  urus: 'lambo2', '720s': 'mclaren', gt3rs: 'porsche',
};

let modalSceneRef = null;

document.addEventListener('DOMContentLoaded', () => {
  loadOrderHistory();
});

async function loadOrderHistory() {
  const user = getUser();

  const loginDiv   = document.getElementById('historyLoginRequired');
  const loadingDiv = document.getElementById('historyLoading');
  const emptyDiv   = document.getElementById('historyEmpty');
  const gridDiv    = document.getElementById('historyGrid');

  if (!user) {
    if (loginDiv) loginDiv.style.display = 'block';
    return;
  }

  if (loadingDiv) loadingDiv.style.display = 'block';

  try {
    const res    = await fetch(`${API}/orders/user/${user.id}`);
    const result = await res.json();

    if (loadingDiv) loadingDiv.style.display = 'none';

    if (!result.success || !result.data || result.data.length === 0) {
      if (emptyDiv) emptyDiv.style.display = 'block';
      return;
    }

    renderOrders(result.data, gridDiv);

  } catch (err) {
    if (loadingDiv) loadingDiv.style.display = 'none';
    if (emptyDiv) {
      emptyDiv.style.display = 'block';
      emptyDiv.querySelector('p').textContent = 'Server se connect nahi ho saka. Backend chal raha hai?';
    }
  }
}

function renderOrders(orders, container) {
  container.innerHTML = '';

  orders.forEach((order, i) => {
    const card = document.createElement('div');
    card.className = 'history-card reveal' + (i % 3 === 1 ? ' delay-1' : i % 3 === 2 ? ' delay-2' : '');
    card.dataset.orderId = order._id;

    const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

    const statusClass = order.status === 'confirmed' ? 'confirmed' : order.status === 'delivered' ? 'delivered' : 'processing';
    const statusText  = order.status === 'confirmed' ? 'CONFIRMED' : order.status === 'delivered' ? 'DELIVERED' : 'PROCESSING';

    card.innerHTML = `
      <canvas class="history-card__canvas" id="hist-canvas-${order._id}"></canvas>
      <div class="history-card__body">
        <p class="history-card__brand">${order.brand || ''}</p>
        <h3 class="history-card__name">${order.carName}</h3>
        <div class="history-card__meta">
          <span class="history-card__price">₹${(order.price / 10000000).toFixed(2)} Cr</span>
          <span class="history-card__date">${dateStr}</span>
        </div>
        <span class="status-badge ${statusClass}">${statusText}</span>
      </div>
    `;

    card.addEventListener('click', () => openModal(order));
    container.appendChild(card);

    // Render 3D car in card
    setTimeout(() => {
      const canvas = document.getElementById(`hist-canvas-${order._id}`);
      if (canvas && window.VeloceThree) {
        const modelKey = MODEL_MAP[order.carKey] || 'ferrari';
        VeloceThree.createCarScene(canvas, {
          color: order.color || '#cc0000',
          modelType: modelKey,
          autoRotate: true,
          bg: null,
          small: true,
        });
      }
    }, 100 * i);
  });

  // Trigger reveal
  setTimeout(() => {
    document.querySelectorAll('.history-card.reveal').forEach(el => {
      el.classList.add('visible');
    });
  }, 100);
}

// ─── MODAL ───
function openModal(order) {
  const overlay  = document.getElementById('modalOverlay');
  const modal    = document.getElementById('orderModal');
  const canvas   = document.getElementById('modalCanvas');

  document.getElementById('modalBrand').textContent   = order.brand || '';
  document.getElementById('modalCarName').textContent = order.carName;

  // Status
  const statusEl    = document.getElementById('modalStatus');
  const statusClass = order.status === 'confirmed' ? 'confirmed' : order.status === 'delivered' ? 'delivered' : 'processing';
  const statusText  = order.status === 'confirmed' ? '✅ CONFIRMED' : order.status === 'delivered' ? '🏎️ DELIVERED' : '⚙️ PROCESSING';
  statusEl.textContent = statusText;
  statusEl.className   = 'modal-status status-badge ' + statusClass;

  // Details
  const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('modalDetails').innerHTML = `
    <div class="modal-detail-item"><div class="modal-detail-label">ORDER ID</div><div class="modal-detail-value">${order.orderId || order._id.slice(-8).toUpperCase()}</div></div>
    <div class="modal-detail-item"><div class="modal-detail-label">ORDER DATE</div><div class="modal-detail-value">${dateStr}</div></div>
    <div class="modal-detail-item"><div class="modal-detail-label">COLOR</div><div class="modal-detail-value">${order.colorName || order.color}</div></div>
    <div class="modal-detail-item"><div class="modal-detail-label">PRICE</div><div class="modal-detail-value">₹${Number(order.price).toLocaleString('en-IN')}</div></div>
    <div class="modal-detail-item"><div class="modal-detail-label">PAYMENT</div><div class="modal-detail-value">${(order.paymentMode || 'full').toUpperCase()}</div></div>
    <div class="modal-detail-item"><div class="modal-detail-label">DELIVERY</div><div class="modal-detail-value">${order.address ? order.address.substring(0, 40) + '...' : '—'}</div></div>
  `;

  // 3D car in modal
  if (canvas && window.VeloceThree) {
    if (modalSceneRef) modalSceneRef.destroy();
    const modelKey = MODEL_MAP[order.carKey] || 'ferrari';
    modalSceneRef = VeloceThree.createCarScene(canvas, {
      color: order.color || '#cc0000',
      modelType: modelKey,
      interactive: true,
      bg: null,
    });
  }

  overlay.classList.add('open');
  modal.style.display = 'block';
  setTimeout(() => modal.classList.add('open'), 10);
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  const modal   = document.getElementById('orderModal');
  overlay.classList.remove('open');
  modal.classList.remove('open');
  setTimeout(() => { modal.style.display = 'none'; }, 350);
  if (modalSceneRef) { modalSceneRef.destroy(); modalSceneRef = null; }
}

window.closeModal = closeModal;