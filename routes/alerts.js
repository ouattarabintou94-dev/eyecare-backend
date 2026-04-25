const express = require('express');
const router = express.Router();
const db = require('../services/db');
const { verifyDoctor } = require('../middleware/auth');

// Toutes les alertes (médecin)
router.get('/', verifyDoctor, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*, u.name as patient_name
       FROM alerts a
       JOIN patients p ON a.patient_id = p.id
       JOIN users u ON p.user_id = u.id
       ORDER BY a.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Marquer une alerte comme lue
router.put('/:id/read', verifyDoctor, async (req, res) => {
  try {
    await db.query('UPDATE alerts SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Alerte marquée comme lue' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

module.exports = router;
