/* ═══════════════════════════════════════════════
   VELOCE — order.js
   Order page: 3D preview, color picker, form
   ═══════════════════════════════════════════════ */

'use strict';

const API_URL = 'http://localhost:5000/api';

// Car data map
const CAR_DATA = {
  sf90:    { name: 'Ferrari SF90 Stradale',    brand: 'Ferrari',     price: 75000000,  specs: '1000 BHP · Hybrid V8 · 2.5s 0-100', model: 'ferrari',  colors: ['#cc0000','#1a1a1a','#f5f0e8','#ffd700'] },
  roma:    { name: 'Ferrari Roma Spider',       brand: 'Ferrari',     price: 42000000,  specs: '620 BHP · V8 Twin · 3.4s 0-100',   model: 'ferrari2', colors: ['#ff6600','#cc0000','#c0c0c0'] },
  huracan: { name: 'Lamborghini Huracán EVO',   brand: 'Lamborghini', price: 37000000,  specs: '640 BHP · V10 · 2.9s 0-100',       model: 'lambo',    colors: ['#ff6600','#00ff88','#ffdd00','#1a1a1a'] },
  urus:    { name: 'Lamborghini Urus Performante',brand: 'Lamborghini',price: 40000000,  specs: '666 BHP · V8 Twin · 3.3s 0-100',   model: 'lambo2',   colors: ['#ffdd00','#cc0000','#f5f0e8'] },
  '720s':  { name: 'McLaren 720S Spider',        brand: 'McLaren',    price: 52000000,  specs: '720 BHP · V8 Twin · 2.8s 0-100',   model: 'mclaren',  colors: ['#ff8000','#1a1a1a','#c0c0c0'] },
  gt3rs:   { name: 'Porsche 911 GT3 RS',         brand: 'Porsche',    price: 28500000,  specs: '525 BHP · Flat-6 · 3.2s 0-100',    model: 'porsche',  colors: ['#c0c0c0','#ffffff','#003366','#cc0000'] },
};

const COLOR_NAMES = {
  '#cc0000': 'Rosso Corsa', '#1a1a1a': 'Nero', '#f5f0e8': 'Bianco',
  '#ffd700': 'Giallo Modena', '#ff6600': 'Arancio', '#00ff88': 'Verde',
  '#ffdd00': 'Giallo', '#c0c0c0': 'Argento', '#ffffff': 'Bianco Puro',
  '#003366': 'Blu Pozzi', '#ff8000': 'McLaren Orange',
};

let currentSceneRef = null;
let selectedColor   = '#cc0000';

document.addEventListener('DOMContentLoaded', () => {
  checkAuthForOrder();
  parseURLParams();
  initColorPicker();
  initOrderForm();
  prefillUserDetails();
});

// ─── CHECK AUTH ───
function checkAuthForOrder() {
  const user     = getUser();
  const required = document.getElementById('loginRequired');
  const form     = document.getElementById('orderForm');
  if (!user) {
    if (required) required.style.display = 'block';
    if (form)     form.style.display     = 'none';
  }
}

// ─── READ URL PARAMS ───
function parseURLParams() {
  const params = new URLSearchParams(window.location.search);
  const carKey = params.get('car');
  if (carKey) {
    const sel = document.getElementById('carSelect');
    if (sel) {
      Array.from(sel.options).forEach(opt => {
        if (opt.value.startsWith(carKey + '|')) sel.value = opt.value;
      });
      updateCarPreview();
    }
  }
}

// ─── PREFILL USER DETAILS ───
function prefillUserDetails() {
  const user = getUser();
  if (!user) return;
  const nameEl  = document.getElementById('fullName');
  const emailEl = document.getElementById('email');
  if (nameEl  && !nameEl.value)  nameEl.value  = user.name || '';
  if (emailEl && !emailEl.value) emailEl.value = user.email || '';
}

// ─── UPDATE 3D PREVIEW & SUMMARY ───
window.updateCarPreview = function () {
  const sel = document.getElementById('carSelect');
  if (!sel || !sel.value) return;

  const parts   = sel.value.split('|');
  const carKey  = parts[0];
  const carInfo = CAR_DATA[carKey];
  if (!carInfo) return;

  // Update text
  document.getElementById('previewCarName').textContent  = carInfo.name;
  document.getElementById('previewCarSpecs').textContent = carInfo.specs;
  document.getElementById('previewCarPrice').textContent = '₹' + (carInfo.price / 10000000).toFixed(2) + ' Crore';

  // Update 3D scene
  const canvas = document.getElementById('orderCanvas');
  if (canvas && window.VeloceThree) {
    if (currentSceneRef) currentSceneRef.destroy();
    currentSceneRef = VeloceThree.createCarScene(canvas, {
      color: selectedColor, modelType: carInfo.model,
      interactive: true, bg: null,
    });
  }

  // Update color picker
  const picker = document.getElementById('previewColors');
  if (picker) {
    picker.innerHTML = '';
    carInfo.colors.forEach(c => {
      const div = document.createElement('div');
      div.className = 'color-option' + (c === selectedColor ? ' active' : '');
      div.style.background = c;
      if (c === '#ffffff' || c === '#f5f0e8') div.style.border = '1px solid #444';
      div.title = COLOR_NAMES[c] || c;
      div.addEventListener('click', () => {
        selectedColor = c;
        document.getElementById('selectedColor').value = c;
        document.getElementById('colorName').textContent = COLOR_NAMES[c] || c;
        document.querySelectorAll('.color-option').forEach(d => d.classList.remove('active'));
        div.classList.add('active');
        if (currentSceneRef) currentSceneRef.setColor(c);
      });
      picker.appendChild(div);
    });
  }

  // Show summary
  updateOrderSummary(carInfo);
};

function updateOrderSummary(carInfo) {
  const summary = document.getElementById('orderSummary');
  if (!summary) return;
  summary.style.display = 'block';
  document.getElementById('summaryModel').textContent = carInfo.name;
  document.getElementById('summaryColor').textContent = COLOR_NAMES[selectedColor] || selectedColor;
  document.getElementById('summaryPrice').textContent = '₹' + carInfo.price.toLocaleString('en-IN');
}

// ─── COLOR PICKER (global palette) ───
function initColorPicker() {
  document.querySelectorAll('.color-option').forEach(opt => {
    opt.addEventListener('click', () => {
      selectedColor = opt.dataset.color || opt.style.background;
      document.getElementById('selectedColor').value = selectedColor;
      document.getElementById('colorName').textContent = opt.title || selectedColor;
      document.querySelectorAll('.color-option').forEach(d => d.classList.remove('active'));
      opt.classList.add('active');
      if (currentSceneRef) currentSceneRef.setColor(selectedColor);
    });
  });
}

// ─── ORDER FORM SUBMIT ───
function initOrderForm() {
  const form = document.getElementById('orderForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = getUser();
    if (!user) { window.location.href = 'login.html'; return; }

    const btn    = document.getElementById('submitBtn');
    const txt    = document.getElementById('submitTxt');
    const loader = document.getElementById('submitLoader');
    const msg    = document.getElementById('formMsg');

    // Validate
    const sel = document.getElementById('carSelect');
    if (!sel.value) { showMsg('Pehle car select karein', 'error'); return; }

    const parts   = sel.value.split('|');
    const carKey  = parts[0];
    const carInfo = CAR_DATA[carKey];

    setLoading(true, btn, txt, loader);
    msg.style.display = 'none';

    const orderData = {
      userId:          user.id,
      userName:        user.name,
      userEmail:       user.email,
      carKey,
      carName:         carInfo.name,
      brand:           carInfo.brand,
      color:           selectedColor,
      colorName:       COLOR_NAMES[selectedColor] || selectedColor,
      price:           carInfo.price,
      fullName:        form.fullName.value.trim(),
      phone:           form.phone.value.trim(),
      email:           form.email.value.trim(),
      address:         form.address.value.trim(),
      paymentMode:     form.paymentMode.value,
      specialRequests: form.specialRequests.value.trim(),
    };

    try {
      const res    = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const result = await res.json();

      if (result.success) {
        form.style.display = 'none';
        const successEl = document.getElementById('orderSuccess');
        const idEl      = document.getElementById('orderId');
        const msgEl     = document.getElementById('successMsg');
        if (successEl) successEl.style.display = 'block';
        if (idEl)      idEl.textContent        = result.data.orderId || result.data._id;
        if (msgEl)     msgEl.textContent        = `${carInfo.name} ka order place ho gaya! 🏎️`;
      } else {
        throw new Error(result.message || 'Order place nahi ho saka');
      }
    } catch (err) {
      const errMsg = err.message.includes('fetch')
        ? '❌ Server se connect nahi ho saka. Backend chal raha hai?'
        : '❌ ' + err.message;
      showMsg(errMsg, 'error');
    } finally {
      setLoading(false, btn, txt, loader);
    }
  });
}

function showMsg(text, type) {
  const el = document.getElementById('formMsg');
  if (!el) return;
  el.textContent   = text;
  el.className     = 'form-banner ' + type;
  el.style.display = 'block';
}

function setLoading(on, btn, txt, loader) {
  btn.disabled      = on;
  txt.style.display    = on ? 'none' : 'inline';
  loader.style.display = on ? 'inline-block' : 'none';
}