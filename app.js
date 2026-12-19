
/* =========================================
   CLOVECTION HUB — APP.JS BUILD 02
   Marketplace + Authentication
   ========================================= */

// PRODUCT CATALOG
const products = [
  {id:'01',name:'Essential Cotton T-Shirt',vendor:'Ruang Jahit Studio',category:'Apparel',price:'Rp 48.000',moq:'MOQ 50 pcs',lead:'7–14 days',art:'TEE',style:'art-shirt',tag:'BEST SELLER'},
  {id:'02',name:'Classic Piqué Polo',vendor:'Ruang Jahit Studio',category:'Apparel',price:'Rp 72.000',moq:'MOQ 50 pcs',lead:'10–14 days',art:'POLO',style:'art-polo',tag:'POPULAR'},
  {id:'03',name:'Premium Pullover Hoodie',vendor:'Northline Apparel',category:'Apparel',price:'Rp 135.000',moq:'MOQ 30 pcs',lead:'14–21 days',art:'HOOD',style:'art-hoodie',tag:'CUSTOM'},
  {id:'04',name:'Corporate Work Uniform',vendor:'Prima Garment Works',category:'Uniform',price:'Rp 165.000',moq:'MOQ 30 sets',lead:'14–21 days',art:'WORK',style:'art-uniform',tag:'VERIFIED'},
  {id:'05',name:'Canvas Everyday Tote Bag',vendor:'Forma Merchandise',category:'Merchandise',price:'Rp 32.000',moq:'MOQ 100 pcs',lead:'7–10 days',art:'TOTE',style:'art-tote',tag:'POPULAR'},
  {id:'06',name:'Custom Embroidered Cap',vendor:'Forma Merchandise',category:'Merchandise',price:'Rp 39.000',moq:'MOQ 50 pcs',lead:'10–14 days',art:'CAP',style:'art-cap',tag:'CUSTOM'}
];

// PRODUCT RENDERING
const grid = document.getElementById('productGrid');
let currentCat = 'all';

function render() {
  if (!grid) return;

  const searchInput = document.getElementById('searchInput');
  const q = searchInput ? searchInput.value.toLowerCase() : '';

  const list = products.filter(p =>
    (currentCat === 'all' || p.category === currentCat) &&
    (p.name + ' ' + p.vendor + ' ' + p.category).toLowerCase().includes(q)
  );

  grid.innerHTML = list.map(p => `
    <article class="product-card">
      <div class="product-image ${p.style}">
        <span class="number">CLV / ${p.id}</span>
        <span class="tag">${p.tag}</span>
        <div class="product-art">${p.art}</div>
      </div>
      <div class="product-info">
        <div class="product-top">
          <div>
            <h3>${p.name}</h3>
            <div class="vendor">by ${p.vendor}</div>
          </div>
          <div class="price">${p.price}
            <div class="vendor">/ unit</div>
          </div>
        </div>
        <div class="product-bottom">
          <span>${p.moq}</span>
          <span>⏱ <b>${p.lead}</b></span>
        </div>
      </div>
    </article>
  `).join('') || '<p>No products found. Try another search.</p>';

  const resultCount = document.getElementById('resultCount');
  if (resultCount) {
    resultCount.textContent = `Showing ${list.length} products`;
  }
}

render();

const searchBtn = document.getElementById('searchBtn');
if (searchBtn) searchBtn.onclick = render;

const searchInput = document.getElementById('searchInput');
if (searchInput) searchInput.addEventListener('input', render);

const categoryFilter = document.getElementById('categoryFilter');
if (categoryFilter) {
  categoryFilter.onchange = e => {
    currentCat = e.target.value;
    document.querySelectorAll('.chip').forEach(c =>
      c.classList.toggle('active', c.dataset.cat === currentCat)
    );
    render();
  };
}

document.querySelectorAll('.chip').forEach(c => {
  c.onclick = () => {
    currentCat = c.dataset.cat;
    if (categoryFilter) categoryFilter.value = currentCat;

    document.querySelectorAll('.chip').forEach(x =>
      x.classList.toggle('active', x === c)
    );

    render();
  };
});

const showAll = document.getElementById('showAll');
if (showAll) {
  showAll.onclick = () => {
    currentCat = 'all';
    if (searchInput) searchInput.value = '';
    if (categoryFilter) categoryFilter.value = 'all';

    document.querySelectorAll('.chip').forEach(c =>
      c.classList.toggle('active', c.dataset.cat === 'all')
    );

    render();
  };
}

// NOTIFICATION
const modal = document.getElementById('modal');
const toast = document.getElementById('toast');
let toastTimer;

function notify(message) {
  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// AUTHENTICATION MODAL
function openModal(type) {
  if (!modal) return;

  modal.classList.add('open');

  const title = document.getElementById('modalTitle');
  const desc = document.getElementById('modalDesc');
  const body = document.getElementById('modalBody');

  if (type === 'login') {
    title.textContent = 'Welcome Back';
    desc.textContent = 'Sign in to your Clovection Hub account.';
    showLoginForm();
  } else {
    title.textContent = 'Join Clovection Hub';
    desc.textContent = 'Choose your account type to get started.';
    showRegisterOptions();
  }
}

function closeModal() {
  if (modal) modal.classList.remove('open');
}

function showRegisterOptions() {
  const body = document.getElementById('modalBody');

  body.innerHTML = `
    <div style="display:grid;gap:12px;">
      <button type="button" data-role="customer"
        style="padding:16px;border:1px solid #c5cdd2;border-radius:8px;background:white;color:#142635;text-align:left;cursor:pointer;">
        <strong>Register as Buyer</strong>
        <div style="font-size:13px;margin-top:5px;">
          Find manufacturers and request production quotations.
        </div>
      </button>

      <button type="button" data-role="vendor"
        style="padding:16px;border:1px solid #c5cdd2;border-radius:8px;background:white;color:#142635;text-align:left;cursor:pointer;">
        <strong>Register as Vendor</strong>
        <div style="font-size:13px;margin-top:5px;">
          Showcase your manufacturing capabilities and receive orders.
        </div>
      </button>
    </div>
  `;

  body.querySelectorAll('[data-role]').forEach(button => {
    button.onclick = () => showRegisterForm(button.dataset.role);
  });
}

function showLoginForm() {
  const body = document.getElementById('modalBody');

  body.innerHTML = `
    <form id="loginForm" style="display:grid;gap:12px;">
      <label>Email Address
        <input name="email" type="email" required autocomplete="email"
          placeholder="you@example.com"
          style="display:block;width:100%;padding:12px;margin-top:6px;box-sizing:border-box;">
      </label>

      <label>Password
        <input name="password" type="password" required minlength="6"
          autocomplete="current-password" placeholder="Enter your password"
          style="display:block;width:100%;padding:12px;margin-top:6px;box-sizing:border-box;">
      </label>

      <button type="submit" id="loginSubmit"
        style="padding:13px;background:#142635;color:white;border:0;border-radius:6px;cursor:pointer;">
        Sign In
      </button>

      <p id="authMessage" style="font-size:13px;"></p>

      <p style="font-size:13px;text-align:center;">
        Don't have an account?
        <a href="#" id="showRegister">Create account</a>
      </p>
    </form>
  `;

  document.getElementById('showRegister').onclick = e => {
    e.preventDefault();
    showRegisterOptions();
  };

  document.getElementById('loginForm').onsubmit = async e => {
    e.preventDefault();

    const form = e.target;
    const button = document.getElementById('loginSubmit');
    const message = document.getElementById('authMessage');

    button.disabled = true;
    button.textContent = 'Signing in...';
    message.textContent = '';

    try {
      if (!window.loginClovection) {
        throw new Error('Authentication belum terhubung. Periksa konfigurasi website.');
      }

      const result = await window.loginClovection(
        form.email.value.trim(),
        form.password.value
      );

      if (result.error) throw result.error;

      message.textContent = 'Login berhasil. Mengarahkan ke dashboard...';
    } catch (error) {
      message.textContent = error.message || 'Login gagal.';
      button.disabled = false;
      button.textContent = 'Sign In';
    }
  };
}

function showRegisterForm(role) {
  const body = document.getElementById('modalBody');
  const isVendor = role === 'vendor';

  body.innerHTML = `
    <form id="registerForm" style="display:grid;gap:12px;">
      <div style="font-size:13px;color:#52616b;">
        Account type: <strong>${isVendor ? 'Vendor / Manufacturing Partner' : 'Buyer / Customer'}</strong>
      </div>

      <label>Full Name
        <input name="fullName" type="text" required maxlength="100"
          autocomplete="name" placeholder="Your full name"
          style="display:block;width:100%;padding:12px;margin-top:6px;box-sizing:border-box;">
      </label>

      ${isVendor ? `
        <label>Business Name
          <input name="businessName" type="text" required maxlength="150"
            placeholder="Your manufacturing business"
            style="display:block;width:100%;padding:12px;margin-top:6px;box-sizing:border-box;">
        </label>
      ` : ''}

      <label>Email Address
        <input name="email" type="email" required autocomplete="email"
          placeholder="you@example.com"
          style="display:block;width:100%;padding:12px;margin-top:6px;box-sizing:border-box;">
      </label>

      <label>Password
        <input name="password" type="password" required minlength="6"
          autocomplete="new-password" placeholder="Minimum 6 characters"
          style="display:block;width:100%;padding:12px;margin-top:6px;box-sizing:border-box;">
      </label>

      <button type="submit" id="registerSubmit"
        style="padding:13px;background:#142635;color:white;border:0;border-radius:6px;cursor:pointer;">
        Create Account
      </button>

      <p id="authMessage" style="font-size:13px;"></p>

      <p style="font-size:13px;text-align:center;">
        Already registered?
        <a href="#" id="showLogin">Sign in</a>
      </p>

      <p style="font-size:12px;color:#52616b;">
        ${isVendor
          ? 'Vendor accounts require verification by Clovection Hub before becoming publicly visible.'
          : 'By registering, you agree to use Clovection Hub responsibly.'}
      </p>
    </form>
  `;

  document.getElementById('showLogin').onclick = e => {
    e.preventDefault();
    showLoginForm();
  };

  document.getElementById('registerForm').onsubmit = async e => {
    e.preventDefault();

    const form = e.target;
    const button = document.getElementById('registerSubmit');
    const message = document.getElementById('authMessage');

    button.disabled = true;
    button.textContent = 'Creating account...';
    message.textContent = '';

    try {
      if (!window.registerClovection) {
        throw new Error('Authentication belum terhubung. Periksa konfigurasi website.');
      }

      const result = await window.registerClovection({
        fullName: form.fullName.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value,
        role: role,
        businessName: isVendor ? form.businessName.value.trim() : ''
      });

      if (result.error) throw result.error;

      message.textContent =
        'Pendaftaran berhasil! Silakan periksa email untuk verifikasi akun sebelum login.';

      button.textContent = 'Registration Submitted';
    } catch (error) {
      message.textContent = error.message || 'Pendaftaran gagal.';
      button.disabled = false;
      button.textContent = 'Create Account';
    }
  };
}

// MODAL EVENTS
document.querySelectorAll('[data-action]').forEach(button => {
  button.onclick = () => openModal(button.dataset.action);
});

const closeModalButton = document.getElementById('closeModal');
if (closeModalButton) closeModalButton.onclick = closeModal;

if (modal) {
  modal.onclick = e => {
    if (e.target === modal) closeModal();
  };
}

// VENDOR PROFILE PLACEHOLDER
document.querySelectorAll('[data-vendor]').forEach(button => {
  button.onclick = () => {
    notify(`${button.dataset.vendor} profile detail will be added in the next build phase.`);
  };
});

// MOBILE MENU
const menuBtn = document.getElementById('menuBtn');
if (menuBtn) {
  menuBtn.onclick = () => {
    document.getElementById('nav').classList.toggle('open');
  };
}

document.querySelectorAll('#nav a').forEach(link => {
  link.onclick = () => {
    document.getElementById('nav').classList.remove('open');
  };
});

console.log('Clovection Hub Build 02 initialized.');
