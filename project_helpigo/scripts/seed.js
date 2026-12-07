// node scripts/seed.js  — creates demo accounts + sample tasks (password for all: password123)
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../db');

const hash = bcrypt.hashSync('password123', 10);
const addUser = (role, name, phone, area) =>
  db.prepare('INSERT OR IGNORE INTO users (role, name, phone, area, password_hash) VALUES (?, ?, ?, ?, ?)')
    .run(role, name, phone, area, hash);
const idOf = phone => db.prepare('SELECT id FROM users WHERE phone = ?').get(phone).id;

addUser('admin',    'Admin',        '01700000000', 'Dhanmondi');
addUser('customer', 'Tania Rahman', '01711111111', 'Mohammadpur');
addUser('customer', 'Nusrat Karim', '01733333333', 'Mirpur');
addUser('helper',   'Rafiq A.',     '01722222222', 'Mirpur');

const tania = idOf('01711111111'), nusrat = idOf('01733333333'), rafiq = idOf('01722222222');

db.prepare(`INSERT OR IGNORE INTO helper_profiles (user_id, travel, nid, verified) VALUES (?, ?, ?, 1)`)
  .run(rafiq, JSON.stringify(['rickshaw', 'motorcycle']), '1234567890');

if (!db.prepare('SELECT 1 FROM addresses WHERE user_id = ?').get(tania)) {
  db.prepare('INSERT INTO addresses (user_id, label, line) VALUES (?, ?, ?)').run(tania, 'Home', 'House 12, Road 5, Mohammadpur');
  db.prepare('INSERT INTO addresses (user_id, label, line) VALUES (?, ?, ?)').run(tania, 'Office', 'Road 11, Gulshan 2');
}

if (!db.prepare('SELECT 1 FROM tasks').get()) {
  const ins = db.prepare(`INSERT INTO tasks (customer_id, helper_id, service, pickup, dropoff, area, km, vehicle, urgent, status,
      shopping_est, service_fee, distance_fee, transport_est, transport_fee, platform_fee, helper_earning, payment_method,
      rating, created_at, accepted_at, completed_at)
    VALUES (@c, @h, @s, @p, @d, @a, @km, @v, @u, @st, @sh, 100, @df, @tr, @tr, 10, @he, 'bKash', @r,
      datetime('now', @ago), datetime('now', @ago), @done)`);

  // active task for Tania, accepted by Rafiq (at pickup)
  const active = ins.run({ c: tania, h: rafiq, s: 'medicine', p: 'Pharmacy, Dhanmondi 27', d: 'House 12, Road 5, Mohammadpur',
    a: 'Mohammadpur', km: 2.1, v: 'walking', u: 0, st: 'pickup', sh: 350, df: 32, tr: 60, he: 132, r: null, ago: '-20 minutes', done: null });
  db.prepare(`INSERT INTO expenses (task_id, amount, note) VALUES (?, 70, 'Rickshaw fare went up because of traffic.')`)
    .run(active.lastInsertRowid);

  // open request for helpers
  ins.run({ c: nusrat, h: null, s: 'grocery', p: 'Mirpur 10', d: 'Mirpur 2', a: 'Mirpur', km: 3.2, v: 'rickshaw',
    u: 0, st: 'posted', sh: 800, df: 48, tr: 60, he: 148, r: null, ago: '-4 minutes', done: null });

  // history
  [['grocery', 'Gulshan 2', 5, 1015, '-3 days', 0], ['parcel', 'Banani', 5, 640, '-5 days', 5]].forEach(([s, a, r, , ago], i) =>
    ins.run({ c: tania, h: rafiq, s, p: 'Banani', d: a, a, km: 4, v: 'motorcycle', u: 0, st: 'completed', sh: 0,
      df: 60, tr: 50, he: 160, r: i === 0 ? null : r, ago, done: null }));
  db.prepare(`UPDATE tasks SET completed_at = accepted_at WHERE status = 'completed'`).run();
}

console.log('Seeded. Logins (password123): admin 01700000000 | customer 01711111111 | helper 01722222222');
