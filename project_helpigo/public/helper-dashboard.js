/* =========================================================
   Helpigo – Helper Dashboard
   ========================================================= */

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const taka = n => '৳' + n.toLocaleString('en-US');
const esc  = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


/* ===== 1. Icons ===== */
const iconPaths = {
  dashboard: 'M4 4h6v7H4z M14 4h6v4h-6z M14 12h6v8h-6z M4 15h6v5H4z',
  bolt:      'M13 2L4 14h7l-1 8 9-12h-7z',
  pin:       'M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z M12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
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
  star:      'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  shield:    'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5',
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
  available: localStorage.getItem('helpigo_available') !== 'false',

  stats: { yesterday: 1060, weekTasks: 12, completed: 148, rating: 4.9, reviews: 212 },

  // শেষ আইটেমটি "আজ"
  week: [
    { day: 'Sat', value: 900 },  { day: 'Sun', value: 1150 }, { day: 'Mon', value: 981 },
    { day: 'Tue', value: 1402 }, { day: 'Wed', value: 1178 }, { day: 'Thu', value: 1009 },
    { day: 'Fri', value: 1240 }
  ],

  requests: [
    { id: 1, icon: 'grocery',  title: 'Grocery Shopping',         route: 'Mirpur 10 → Mirpur 2',       km: 3.2, ago: '4 min ago',  vehicle: 'Rickshaw',   shopping: 800, earning: 148, urgent: false, customer: 'Nusrat K.' },
    { id: 2, icon: 'medicine', title: 'Medicine Pickup',          route: 'Dhanmondi → Mohammadpur',    km: 2.1, ago: '7 min ago',  vehicle: 'Walking',    shopping: 350, earning: 130, urgent: true,  customer: 'Tania R.' },
    { id: 3, icon: 'parcel',   title: 'Parcel Pickup & Delivery', route: 'Banani → Gulshan 2',         km: 4.0, ago: '11 min ago', vehicle: 'Motorcycle', shopping: 0,   earning: 165, urgent: false, customer: 'Imran H.' }
  ],

  active: {
    title: 'Medicine Pickup', customer: 'Tania R.', area: 'Mohammadpur',
    from: 'Pharmacy, Dhanmondi 27', to: 'House 12, Road 5, Mohammadpur',
    eta: 12, stepIndex: 1, steps: ['Accepted', 'Pickup', 'Delivery', 'Done'],
    earning: 130, shopping: 350, receipt: null, expenses: []
  },

  recent: [
    { title: 'Grocery Shopping', area: 'Banani',   amount: 148, rating: 5 },
    { title: 'Parcel Delivery',  area: 'Tejgaon',  amount: 175, rating: 5 },
    { title: 'Daily Errands',    area: 'Farmgate', amount: 120, rating: 5 },
    { title: 'Medicine Pickup',  area: 'Mirpur',   amount: 130, rating: 5 }
  ]
};

function readUser() {
  try {
    const u = JSON.parse(localStorage.getItem('helpigo_user'));
    if (u && u.name) return u;
  } catch (e) {}
  // লগইন বাধ্যতামূলক করতে নিচের লাইন চালু করুন:
  // window.location.href = 'login.html';
  return { name: 'Rafiq A.', role: 'helper' };
}


/* ===== 3. Header + sidebar ===== */
function renderHeader() {
  const h = new Date().getHours();
  const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const first = user.name.trim().split(' ')[0];
  const n = data.requests.length;

  $('#greeting').textContent = `${part}, ${first}`;
  $('#avatarBtn').textContent = first.charAt(0).toUpperCase();
  $('#verifyName').textContent = `${user.name} · Mirpur`;

  $('#subGreeting').textContent = !data.available
    ? 'You’re offline. Go online to get task requests.'
    : n > 0
      ? `You have ${n} new task request${n > 1 ? 's' : ''} nearby.`
      : 'No new requests right now. We’ll notify you.';

  const badge = $('#reqBadge');
  badge.textContent = n;
  badge.hidden = !data.available || n === 0;

  const btn = $('#availBtn');
  btn.classList.toggle('on', data.available);
  btn.classList.toggle('off', !data.available);
  btn.setAttribute('aria-checked', data.available);
  $('#availText').textContent = data.available ? 'Available' : 'Offline';
}


/* ===== 4. Stats ===== */
function renderStats() {
  const today = data.week[data.week.length - 1].value;
  const weekTotal = data.week.reduce((s, d) => s + d.value, 0);
  const diff = today - data.stats.yesterday;

  const cards = [
    { ico: 'wallet',    label: 'Today’s earnings', value: taka(today),
      sub: `${diff >= 0 ? '↑' : '↓'} ${taka(Math.abs(diff))} vs yesterday`, up: diff >= 0 },
    { ico: 'dashboard', label: 'This week',        value: taka(weekTotal), sub: `7 days, ${data.stats.weekTasks} tasks` },
    { ico: 'check',     label: 'Tasks completed',  value: String(data.stats.completed), sub: 'All time' },
    { ico: 'star',      label: 'Rating',           value: String(data.stats.rating), sub: `${data.stats.reviews} reviews` }
  ];

  $('#stats').innerHTML = cards.map(c => `
    <div class="card stat">
      <span class="stat-ico">${icon(c.ico)}</span>
      <span class="stat-label">${c.label}</span>
      <span class="stat-value">${c.value}</span>
      <span class="stat-sub ${c.up ? 'up' : ''}">${c.sub}</span>
    </div>`).join('');
}


/* ===== 5. Task requests ===== */
function renderRequests() {
  const card = $('#requestsCard');
  card.id = 'requestsCard';
  card.setAttribute('data-anchor', 'requests');
  const n = data.requests.length;

  if (!data.available) {
    card.innerHTML = `
      <div class="card-head"><h2 id="requests">New task requests nearby</h2></div>
      <div class="empty">
        <span class="empty-ico">${icon('bolt')}</span>
        <h3>You’re offline</h3>
        <p>Turn on availability to receive nearby task requests.</p>
        <button class="btn btn-primary btn-lg" data-action="go-online">Go online</button>
      </div>`;
    return;
  }

  if (n === 0) {
    card.innerHTML = `
      <div class="card-head"><h2 id="requests">New task requests nearby</h2></div>
      <div class="empty">
        <span class="empty-ico">${icon('check')}</span>
        <h3>You’re all caught up</h3>
        <p>New requests will appear here as soon as they come in.</p>
      </div>`;
    return;
  }

  const list = data.requests.map(r => `
    <article class="req" data-id="${r.id}">
      <span class="req-ico">${icon(r.icon)}</span>
      <div class="req-main">
        <div class="req-title"><b>${esc(r.title)}</b>${r.urgent ? '<span class="pill red">Urgent</span>' : ''}</div>
        <p>${esc(r.route)} · ${r.km.toFixed(1)} km · ${r.ago}</p>
        <div class="chips-row">
          <span class="chip-sm teal">${r.vehicle}</span>
          <span class="chip-sm">${r.shopping > 0 ? 'Est. shopping ' + taka(r.shopping) : 'No shopping cost'}</span>
        </div>
      </div>
      <div class="req-side">
        <b class="earn">${taka(r.earning)}</b><span>your earning</span>
        <div class="req-actions">
          <button class="btn btn-outline btn-sm" data-action="reject" data-id="${r.id}">Reject</button>
          <button class="btn btn-primary btn-sm" data-action="accept" data-id="${r.id}">Accept</button>
        </div>
      </div>
    </article>`).join('');

  card.innerHTML = `
    <div class="card-head"><h2 id="requests">New task requests nearby</h2><span class="pill teal">${n} nearby</span></div>
    <div class="req-list">${list}</div>`;
}


/* ===== 6. Active task ===== */
function renderActive() {
  const card = $('#activeCard');
  const a = data.active;

  if (!a) {
    card.innerHTML = `
      <div class="card-head"><h2 id="active">Active task</h2></div>
      <div class="empty">
        <span class="empty-ico">${icon('bolt')}</span>
        <h3>No active task</h3>
        <p>Accept a request to get started.</p>
        <a class="btn btn-primary btn-lg" href="#requests">See requests</a>
      </div>`;
    return;
  }

  const steps = a.steps.map((label, i) => {
    const cls = i < a.stepIndex ? 'done' : i === a.stepIndex ? 'current' : 'todo';
    return `<li class="step ${cls}">
      <span class="dot">${cls === 'done' ? icon('check') : ''}</span>
      <span class="step-label">${label}</span></li>`;
  }).join('');

  let receipt;
  if (a.shopping <= 0) {
    receipt = '<div class="receipt-ok">No shopping receipt needed for this task.</div>';
  } else if (a.receipt) {
    receipt = `<label class="btn btn-lg full btn-done">
      <input type="file" id="receiptInput" accept="image/*">✓ Receipt uploaded (tap to replace)</label>`;
  } else {
    receipt = `<label class="btn btn-primary btn-lg full">
      <input type="file" id="receiptInput" accept="image/*">Upload receipt</label>`;
  }

  const expenses = a.expenses.map(x => `
    <div class="expense-note">Transport ${taka(x.amount)}${x.note ? ' · ' + esc(x.note) : ''} · waiting for customer approval</div>`).join('');

  const next = a.steps[a.stepIndex + 1];

  card.innerHTML = `
    <div class="card-head"><h2 id="active">Active task</h2><span class="pill teal">In progress</span></div>
    <p class="task-title">${esc(a.title)} · ${esc(a.customer)}</p>

    <ol class="stepper four">${steps}</ol>

    <div class="addr-box">
      <div><small>Pick up from</small><b>${esc(a.from)}</b></div>
      <div><small>Deliver to</small><b>${esc(a.to)}</b></div>
    </div>

    <div class="map mini">
      <svg viewBox="0 0 388 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M32 64Q112 20 192 46T352 20" fill="none" stroke="#009688" stroke-width="3" stroke-dasharray="6 5"/>
        <circle cx="32" cy="64" r="7" fill="#102A43"/>
        <circle cx="352" cy="20" r="7" fill="#009688"/>
      </svg>
      <div class="map-label">Live route · ETA ${a.eta} min</div>
    </div>

    ${receipt}

    <div class="btn-row two">
      <button class="btn btn-outline" data-action="add-expense">Add transport expense</button>
      <button class="btn btn-outline" data-action="update-status">Update status</button>
    </div>
    ${expenses}
    <p class="note-sm">${next ? `Next step: ${next}. ` : ''}Extra fares need the customer’s approval.</p>`;
}


/* ===== 7. Earnings chart ===== */
function renderEarnings() {
  const total = data.week.reduce((s, d) => s + d.value, 0);
  const max = Math.max(...data.week.map(d => d.value));
  const last = data.week.length - 1;

  const bars = data.week.map((d, i) => `
    <div class="bar-col">
      <div class="bar ${i === last ? 'today' : ''}" tabindex="0"
           style="height:${(d.value / max * 100).toFixed(1)}%"
           aria-label="${d.day}: ${taka(d.value)}">
        <span class="bar-val">${taka(d.value)}</span>
      </div>
      <span class="bar-day">${d.day}</span>
    </div>`).join('');

  $('#earningsCard').innerHTML = `
    <div class="card-head"><h2 id="earnings">Earnings this week</h2><span class="week-total">${taka(total)}</span></div>
    <div class="chart">
      <div class="gridline g100"></div><div class="gridline g50"></div><div class="gridline g0"></div>
      <div class="bars">${bars}</div>
    </div>`;
}


/* ===== 8. Recent completed ===== */
function renderRecent() {
  const rows = data.recent.map(t => `
    <div class="done-row">
      <span class="done-ico">${icon('check')}</span>
      <div class="done-info">
        <b>${esc(t.title)}</b>
        <span>${esc(t.area)} · Completed ${t.rating
          ? `<span class="stars">${'★'.repeat(t.rating)}</span>`
          : '· awaiting rating'}</span>
      </div>
      <span class="done-amount">${taka(t.amount)}</span>
    </div>`).join('');

  $('#recentCard').innerHTML = `
    <div class="card-head"><h2 id="recent">Recent completed tasks</h2></div>
    ${rows}`;
}


/* ===== 9. Toast + modals ===== */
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


/* ===== 10. Actions ===== */
function buildActive(r) {
  const [from, to] = r.route.split(' → ');
  return {
    title: r.title, customer: r.customer, area: to, from, to,
    eta: Math.max(6, Math.round(r.km * 4)), stepIndex: 0,
    steps: ['Accepted', 'Pickup', 'Delivery', 'Done'],
    earning: r.earning, shopping: r.shopping, receipt: null, expenses: []
  };
}

function completeTask() {
  const a = data.active;
  data.week[data.week.length - 1].value += a.earning;
  data.stats.completed += 1;
  data.stats.weekTasks += 1;
  data.recent.unshift({ title: a.title, area: a.area, amount: a.earning, rating: null });
  data.recent = data.recent.slice(0, 4);
  data.active = null;
  // fetch('/api/tasks/ID/complete', { method: 'POST' })
  closeModals();
  renderAll();
  toast(`Task completed! You earned ${taka(a.earning)}.`);
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const a = data.active;

  switch (btn.dataset.action) {

    case 'go-online':
      data.available = true;
      localStorage.setItem('helpigo_available', 'true');
      renderAll();
      break;

    case 'accept': {
      if (a) { toast('Finish your current task before accepting a new one.'); break; }
      const r = data.requests.find(x => x.id === id);
      if (!r) break;
      data.requests = data.requests.filter(x => x.id !== id);
      data.active = buildActive(r);
      // fetch('/api/requests/ID/accept', { method: 'POST' })
      renderAll();
      toast('Task accepted. Head to the pickup point!');
      $('#activeCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
      break;
    }

    case 'reject': {
      const row = btn.closest('.req');
      if (row) row.classList.add('leaving');
      setTimeout(() => {
        data.requests = data.requests.filter(x => x.id !== id);
        // fetch('/api/requests/ID/reject', { method: 'POST' })
        renderAll();
        toast('Request rejected.');
      }, 230);
      break;
    }

    case 'update-status':
      if (!a) break;
      if (a.stepIndex === 1 && a.shopping > 0 && !a.receipt) {
        toast('Upload the shopping receipt first.');
        break;
      }
      if (a.stepIndex >= a.steps.length - 2) {
        $('#doneText').textContent =
          `Make sure the customer has received everything. You’ll earn ${taka(a.earning)}.`;
        openModal('completeModal');
      } else {
        a.stepIndex += 1;
        a.eta = Math.max(3, a.eta - 4);
        renderActive();
        toast(`Status updated: ${a.steps[a.stepIndex]}`);
      }
      break;

    case 'confirm-complete':
      completeTask();
      break;

    case 'add-expense':
      $('#expAmount').value = '';
      $('#expNote').value = '';
      $('#expError').hidden = true;
      openModal('expenseModal');
      setTimeout(() => $('#expAmount').focus(), 50);
      break;

    case 'save-expense': {
      const amount = Number($('#expAmount').value);
      if (!(amount > 0)) { $('#expError').hidden = false; break; }
      a.expenses.push({ amount, note: $('#expNote').value.trim() });
      // fetch('/api/tasks/ID/expenses', { method: 'POST', body: ... })
      closeModals();
      renderActive();
      toast('Expense sent for customer approval.');
      break;
    }

    case 'close-modal':
      closeModals();
      break;
  }
});

// রসিদ আপলোড
document.addEventListener('change', e => {
  if (e.target.id !== 'receiptInput') return;
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { toast('Please choose an image file.'); return; }
  if (file.size > 5 * 1024 * 1024)     { toast('Image must be smaller than 5 MB.'); return; }
  data.active.receipt = file.name;
  // const form = new FormData(); form.append('receipt', file); fetch('/api/receipts', ...)
  renderActive();
  toast('Receipt uploaded.');
});

// Available / Offline
$('#availBtn').addEventListener('click', () => {
  data.available = !data.available;
  localStorage.setItem('helpigo_available', data.available);
  renderAll();
  toast(data.available ? 'You’re online. Requests will appear here.' : 'You’re offline.');
});


/* ===== 11. Dropdowns, sidebar, nav ===== */
const bellBtn    = $('#bellBtn');
const bellMenu   = $('#bellMenu');
const avatarBtn  = $('#avatarBtn');
const avatarMenu = $('#avatarMenu');

function closeMenus() { bellMenu.hidden = true; avatarMenu.hidden = true; }

bellBtn.addEventListener('click', e => {
  e.stopPropagation();
  const open = bellMenu.hidden;
  closeMenus();
  bellMenu.hidden = !open;
  if (open) $('#bellDot').hidden = true;
});
avatarBtn.addEventListener('click', e => {
  e.stopPropagation();
  const open = avatarMenu.hidden;
  closeMenus();
  avatarMenu.hidden = !open;
});
document.addEventListener('click', e => { if (!e.target.closest('.menu-wrap')) closeMenus(); });

$('#logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('helpigo_user');
  window.location.href = 'login.html';
});

const sidebar = $('#sidebar');
const scrim   = $('#scrim');
const openSidebar  = () => { sidebar.classList.add('open');    scrim.classList.add('show'); };
const closeSidebar = () => { sidebar.classList.remove('open'); scrim.classList.remove('show'); };
$('#menuBtn').addEventListener('click', openSidebar);
scrim.addEventListener('click', closeSidebar);

// sidebar এর # লিংকে ক্লিক করলে active মেনু বদলাবে
$$('.nav-item').forEach(link => {
  link.addEventListener('click', () => {
    if (link.getAttribute('href').startsWith('#')) {
      $$('.nav-item').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }
    closeSidebar();
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeMenus(); closeModals(); closeSidebar(); }
});


/* ===== 12. Start ===== */
function renderAll() {
  renderHeader();
  renderStats();
  renderRequests();
  renderActive();
  renderEarnings();
  renderRecent();
}

injectIcons();
renderAll();