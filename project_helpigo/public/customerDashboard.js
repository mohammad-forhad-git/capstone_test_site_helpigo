/* =========================================================
   Helpigo – Customer Dashboard
   ========================================================= */

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];


/* ===== 1. Icons ===== */
const iconPaths = {
  dashboard: 'M4 4h6v7H4z M14 4h6v4h-6z M14 12h6v8h-6z M4 15h6v5H4z',
  plus:      'M12 5v14 M5 12h14',
  bolt:      'M13 2L4 14h7l-1 8 9-12h-7z',
  pin:       'M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z M12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  clock:     'M12 7v5l3 2 M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  wallet:    'M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z M3 7l12-3v3 M17 14h2',
  user:      'M12 12a4 4 0 100-8 4 4 0 000 8z M4 21c0-4 4-6 8-6s8 2 8 6',
  chat:      'M4 5h16v11H9l-5 4z',
  bell:      'M6 16V11a6 6 0 0112 0v5l2 2H4z M10 21h4',
  grocery:   'M3 4h2l2.4 11h10.2L20 7H6 M9 19.5h.01 M17 19.5h.01',
  medicine:  'M9.5 8.5l6 6 M4.5 15.5l6-6.5a3.5 3.5 0 015 5l-6 6.5a3.5 3.5 0 01-5-5z',
  shopping:  'M5 8h14l-1 12H6z M9 8a3 3 0 016 0',
  parcel:    'M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z M3 7.5l9 4.5 9-4.5 M12 12v9',
  errands:   'M9 6h11 M9 12h11 M9 18h11 M4 6l1 1 2-2 M4 12l1 1 2-2 M4 18l1 1 2-2',
  check:     'M5 12.5l4.5 4.5L19 7.5',
  menu:      'M4 6h16 M4 12h16 M4 18h16',
  logout:    'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9'
};

const icon = name =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;

function injectIcons(root = document) {
  $$('[data-icon]', root).forEach(el => { el.innerHTML = icon(el.dataset.icon); });
}


/* ===== 2. Data (ডেমো – এখানে API থেকে আসা ডেটা বসবে) ===== */
const user = readUser();

const data = {
  task: {
    service: 'Medicine Pickup',
    area: 'Mohammadpur',
    stepIndex: 2,                                   // 0-based: 2 = Pickup
    steps: ['Posted', 'Accepted', 'Pickup', 'Delivery', 'Complete'],
    status: 'Rafiq is at the pharmacy · ETA 12 min',
    helper: { name: 'Rafiq A.', initial: 'R', rating: 4.9, vehicle: 'Motorcycle', phone: '01700000000' }
  },
  approval: {
    status: 'pending',                              // pending | approved | declined
    title: 'Rafiq added a transport expense',
    note: 'Rickshaw fare went up because of traffic.',
    estimated: 60,
    actual: 70
  },
  costs: { shopping: 350, service: 100, distance: 32, transport: 60, platform: 10 },
  payment: 'bKash',
  orders: [
    { id: 1, icon: 'grocery',  title: 'Grocery Shopping',         meta: 'Gulshan 2 · 24 Nov · ৳1,015',        status: 'Completed', rating: null },
    { id: 2, icon: 'parcel',   title: 'Parcel Pickup & Delivery', meta: 'Banani → Uttara · 20 Nov · ৳640',    status: 'Completed', rating: 5 },
    { id: 3, icon: 'errands',  title: 'Daily Errands',            meta: 'Mirpur · 15 Nov · ৳420',             status: 'Cancelled', rating: null }
  ],
  addresses: [
    { label: 'Home',   line: 'House 12, Road 5, Mohammadpur' },
    { label: 'Office', line: 'Road 11, Gulshan 2' }
  ]
};

function readUser() {
  try {
    const u = JSON.parse(localStorage.getItem('helpigo_user'));
    if (u && u.name) return u;
  } catch (e) {}
  // লগইন বাধ্যতামূলক করতে নিচের লাইন চালু করুন:
  // window.location.href = 'login.html';
  return { name: 'Tania', role: 'customer' };
}

const taka = n => '৳' + n.toLocaleString('en-US');


/* ===== 3. Header (greeting, avatar, badge) ===== */
function renderHeader() {
  const h = new Date().getHours();
  const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const first = user.name.trim().split(' ')[0];

  $('#greeting').textContent = `${part}, ${first}`;
  $('#avatarBtn').textContent = first.charAt(0).toUpperCase();

  $('#subGreeting').textContent = data.task
    ? `Your ${data.task.service} is in progress.`
    : 'You have no active tasks right now.';

  const badge = $('#taskBadge');
  badge.textContent = data.task ? 1 : 0;
  badge.hidden = !data.task;
}


/* ===== 4. Active task ===== */
function renderTask() {
  const card = $('#taskCard');
  const t = data.task;

  if (!t) {
    card.innerHTML = `
      <div class="card-head"><h2>Your active task</h2></div>
      <div class="empty">
        <span class="empty-ico">${icon('bolt')}</span>
        <h3>No active task</h3>
        <p>Book a helper and track your task here.</p>
        <a class="btn btn-primary btn-lg" href="book-task.html">+ New task</a>
      </div>`;
    return;
  }

  const steps = t.steps.map((label, i) => {
    const cls = i < t.stepIndex ? 'done' : i === t.stepIndex ? 'current' : 'todo';
    return `<li class="step ${cls}">
      <span class="dot">${cls === 'done' ? icon('check') : ''}</span>
      <span class="step-label">${label}</span></li>`;
  }).join('');

  card.innerHTML = `
    <div class="card-head">
      <h2>Your active task</h2><span class="pill teal">In progress</span>
    </div>
    <p class="task-title">${t.service} · ${t.area}</p>

    <ol class="stepper">${steps}</ol>

    <div class="helper">
      <span class="helper-av">${t.helper.initial}</span>
      <div class="helper-info">
        <b>${t.helper.name}</b>
        <span>★ ${t.helper.rating} · ${t.helper.vehicle} · ID verified</span>
      </div>
      <div class="helper-actions">
        <a class="btn btn-outline btn-sm" href="tel:${t.helper.phone}">Call</a>
        <button class="btn btn-primary btn-sm" data-action="message">Message</button>
      </div>
    </div>

    <div class="map">
      <svg viewBox="0 0 592 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M46 138Q196 48 316 98T556 36" fill="none" stroke="#009688" stroke-width="3" stroke-dasharray="6 5"/>
        <circle cx="46" cy="138" r="8" fill="#102A43"/>
        <circle cx="556" cy="36" r="8" fill="#009688"/>
        <circle class="pulse" cx="236" cy="78" r="10" fill="#009688" opacity=".4"/>
        <circle cx="236" cy="78" r="10" fill="#fff" stroke="#009688" stroke-width="3"/>
        <text x="46" y="162" font-size="12" font-weight="600" fill="#52687D">Pharmacy</text>
        <text x="556" y="60" font-size="12" font-weight="600" fill="#52687D" text-anchor="middle">You</text>
      </svg>
      <div class="map-label">${t.status}</div>
    </div>

    <div class="btn-row">
      <button class="btn btn-primary" data-action="view-map">View full map</button>
      <button class="btn btn-outline" data-action="cancel-task">Cancel task</button>
    </div>`;
}


/* ===== 5. Approval + cost summary ===== */
function getCostLines() {
  const c = data.costs;
  const ap = data.approval;
  const transportLabel = ap.status === 'pending'  ? 'Transport (pending approval)'
                       : ap.status === 'approved' ? 'Transport (approved)'
                       : 'Transport (estimated)';
  const lines = [
    ['Shopping (estimated)', c.shopping],
    ['Helper service fee',   c.service],
    ['Distance fee (2.1 km)', c.distance],
    [transportLabel,        c.transport],
    ['Platform fee',        c.platform]
  ];
  const total = lines.reduce((sum, l) => sum + l[1], 0);
  return { lines, total };
}

function renderApproval() {
  const card = $('#approvalCard');
  const ap = data.approval;

  if (!data.task) {
    card.innerHTML = `
      <div class="card-head"><h2>Approval needed</h2><span class="pill teal">All clear</span></div>
      <div class="empty"><h3>Nothing to approve</h3><p>Extra expenses from helpers will show up here.</p></div>`;
    return;
  }

  let badge, body;
  if (ap.status === 'pending') {
    badge = '<span class="pill amber">1 request</span>';
    body = `
      <div class="approval">
        <b>${ap.title}</b>
        <p>${ap.note}</p>
        <div class="change">Estimated ${taka(ap.estimated)} &nbsp;→&nbsp; Actual ${taka(ap.actual)}</div>
        <div class="btn-row">
          <button class="btn btn-outline" data-action="decline">Decline</button>
          <button class="btn btn-primary" data-action="approve">Approve</button>
        </div>
      </div>`;
  } else {
    badge = '<span class="pill teal">All clear</span>';
    body = `<div class="resolved">${
      ap.status === 'approved'
        ? `You approved the transport fare of ${taka(ap.actual)}.`
        : `You declined the change. The estimated fare of ${taka(ap.estimated)} stays.`
    }</div>`;
  }

  const { lines, total } = getCostLines();
  const rows = lines.map(l =>
    `<div class="cost-row"><span>${l[0]}</span><span>${taka(l[1])}</span></div>`).join('');

  card.innerHTML = `
    <div class="card-head"><h2>Approval needed</h2>${badge}</div>
    ${body}
    <div class="cost">
      <h3>Cost summary</h3>
      ${rows}
      <div class="cost-total"><span>Estimated total</span><span>${taka(total)}</span></div>
      <div class="cost-final"><span>Final total</span><span>Pending receipt</span></div>
      <div class="pay-with"><span>Pay with</span><b>${data.payment}</b></div>
    </div>`;
}


/* ===== 6. Recent orders ===== */
let ratingOrderId = null;
let pickedStars = 0;

function statusPill(status) {
  return status === 'Cancelled'
    ? '<span class="pill grey">Cancelled</span>'
    : '<span class="pill teal">Completed</span>';
}

function renderOrders() {
  const rows = data.orders.map(o => {
    let extra = '';
    if (o.status === 'Completed') {
      extra = o.rating
        ? `<span class="stars" aria-label="${o.rating} stars">${'★'.repeat(o.rating)}${'☆'.repeat(5 - o.rating)}</span>`
        : `<button class="rate-btn" data-action="rate" data-id="${o.id}">Rate helper</button>`;
    }
    return `
      <div class="order">
        <span class="order-ico">${icon(o.icon)}</span>
        <div class="order-info"><b>${o.title}</b><span>${o.meta}</span></div>
        <div class="order-side">${statusPill(o.status)}${extra}</div>
      </div>`;
  }).join('');

  $('#ordersCard').innerHTML = `
    <div class="card-head"><h2>Recent orders</h2><a href="orders.html" class="link">View all</a></div>
    ${rows}`;
}


/* ===== 7. Addresses + payment methods ===== */
function renderAddresses() {
  const addr = data.addresses.map(a => `
    <div class="addr">
      <span class="addr-ico">${icon('pin')}</span>
      <div><b>${a.label}</b><span>${a.line}</span></div>
    </div>`).join('');

  const chips = ['bKash', 'Nagad', 'Cash', 'Online'].map(m =>
    `<button class="chip ${m === data.payment ? 'selected' : ''}" data-action="select-pay" data-method="${m}">${m}</button>`
  ).join('');

  $('#addressCard').innerHTML = `
    <div class="card-head"><h2>Saved addresses</h2><a href="profile.html#addresses" class="link">Manage</a></div>
    ${addr}
    <hr class="divider">
    <p class="sub-title">Payment methods</p>
    <div class="pay-chips">${chips}</div>`;
}


/* ===== 8. Toast + modals ===== */
let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
}

function openModal(id) {
  $('#' + id).hidden = false;
  document.body.classList.add('no-scroll');
}
function closeModals() {
  $$('.modal').forEach(m => { m.hidden = true; });
  document.body.classList.remove('no-scroll');
}

$$('.modal').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) closeModals(); });
});


/* ===== 9. Rating stars ===== */
const starBtns = $$('#starsPick button');

function paintStars(n) {
  starBtns.forEach(b => b.classList.toggle('on', Number(b.dataset.star) <= n));
}
starBtns.forEach(b => {
  b.addEventListener('mouseenter', () => paintStars(Number(b.dataset.star)));
  b.addEventListener('mouseleave', () => paintStars(pickedStars));
  b.addEventListener('click', () => {
    pickedStars = Number(b.dataset.star);
    paintStars(pickedStars);
    $('#submitRating').disabled = false;
  });
});


/* ===== 10. Actions (সব বাটনের কাজ এখানে) ===== */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  switch (action) {
    case 'approve':
      data.approval.status = 'approved';
      data.costs.transport = data.approval.actual;
      // fetch('/api/tasks/ID/approve', { method: 'POST' })
      renderApproval();
      toast('Transport expense approved.');
      break;

    case 'decline':
      data.approval.status = 'declined';
      data.costs.transport = data.approval.estimated;
      // fetch('/api/tasks/ID/decline', { method: 'POST' })
      renderApproval();
      toast('Request declined.');
      break;

    case 'cancel-task':
      openModal('cancelModal');
      break;

    case 'confirm-cancel': {
      const { lines, total } = getCostLines();
      const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      data.orders.unshift({
        id: Date.now(), icon: 'medicine', title: data.task.service,
        meta: `${data.task.area} · ${today} · ${taka(total)}`, status: 'Cancelled', rating: null
      });
      data.task = null;
      // fetch('/api/tasks/ID/cancel', { method: 'POST' })
      closeModals();
      renderAll();
      toast('Task cancelled.');
      break;
    }

    case 'rate':
      ratingOrderId = Number(btn.dataset.id);
      pickedStars = 0;
      paintStars(0);
      $('#submitRating').disabled = true;
      openModal('rateModal');
      break;

    case 'submit-rating': {
      const order = data.orders.find(o => o.id === ratingOrderId);
      if (order) order.rating = pickedStars;
      // fetch('/api/orders/ID/rating', { method: 'POST', body: ... })
      closeModals();
      renderOrders();
      toast('Thanks for your feedback!');
      break;
    }

    case 'select-pay':
      data.payment = btn.dataset.method;
      renderAddresses();
      renderApproval();
      toast(`Payment method: ${data.payment}`);
      break;

    case 'message':
      toast('Chat with your helper will open here.');
      break;

    case 'view-map':
      toast('Full live map will open here.');
      break;

    case 'close-modal':
      closeModals();
      break;
  }
});


/* ===== 11. Dropdowns (bell + avatar) ===== */
const bellBtn    = $('#bellBtn');
const bellMenu   = $('#bellMenu');
const avatarBtn  = $('#avatarBtn');
const avatarMenu = $('#avatarMenu');

function closeMenus() {
  bellMenu.hidden = true;
  avatarMenu.hidden = true;
}

bellBtn.addEventListener('click', e => {
  e.stopPropagation();
  const open = bellMenu.hidden;
  closeMenus();
  bellMenu.hidden = !open;
  if (open) $('#bellDot').hidden = true;          // পড়া হয়ে গেছে
});

avatarBtn.addEventListener('click', e => {
  e.stopPropagation();
  const open = avatarMenu.hidden;
  closeMenus();
  avatarMenu.hidden = !open;
});

document.addEventListener('click', e => {
  if (!e.target.closest('.menu-wrap')) closeMenus();
});

$('#logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('helpigo_user');
  window.location.href = 'login.html';
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeMenus(); closeModals(); closeSidebar(); }
});


/* ===== 12. Mobile sidebar ===== */
const sidebar = $('#sidebar');
const scrim   = $('#scrim');

function openSidebar()  { sidebar.classList.add('open');    scrim.classList.add('show'); }
function closeSidebar() { sidebar.classList.remove('open'); scrim.classList.remove('show'); }

$('#menuBtn').addEventListener('click', openSidebar);
scrim.addEventListener('click', closeSidebar);


/* ===== 13. Start ===== */
function renderAll() {
  renderHeader();
  renderTask();
  renderApproval();
  renderOrders();
  renderAddresses();
}

injectIcons();
renderAll();