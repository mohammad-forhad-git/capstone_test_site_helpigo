const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { toId } = require('../lib/validate');
const notify = require('../lib/notify');

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

/* ?status=pending|verified|all */
router.get('/helpers', (req, res) => {
  const f = req.query.status === 'verified' ? 'AND p.verified = 1' : req.query.status === 'all' ? '' : 'AND p.verified = 0';
  res.json(db.prepare(`SELECT u.id, u.name, u.phone, u.area, p.nid, p.travel, p.verified, u.created_at AS createdAt
                       FROM users u JOIN helper_profiles p ON p.user_id = u.id
                       WHERE 1 = 1 ${f} ORDER BY u.id DESC`).all());
});

/* body: { verified: true|false } — documents: GET /api/files/helper/:id/nid_front etc. */
router.post('/helpers/:id/verify', (req, res) => {
  const id = toId(req.params.id);
  const verified = (req.body || {}).verified === false ? 0 : 1;
  const r = id && db.prepare('UPDATE helper_profiles SET verified = ? WHERE user_id = ?').run(verified, id);
  if (!r || !r.changes) return res.status(404).json({ error: 'Helper not found' });
  notify(id, verified ? 'ID verified' : 'ID rejected',
    verified ? 'You can now accept tasks.' : 'We could not verify your ID. Please contact support.');
  res.json({ id, verified: !!verified });
});

module.exports = router;
