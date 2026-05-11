const express = require('express');
const router = express.Router();
const db = require('../services/db');
const { verifyToken, verifyDoctor } = require('../middleware/auth');

router.get('/', verifyToken, async (req, res) => {
  try {
    const { id: userId, role } = req.user;

    if (role === 'doctor') {
      // Le médecin voit uniquement les RDV de SES patients
      const [appointments] = await db.query(
        `SELECT a.*, u.name AS patient_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN users u ON p.user_id = u.id
         WHERE p.medecin_id = ?
         ORDER BY a.date DESC`,
        [userId]
      );
      return res.json(appointments);
    }

    // Le patient voit uniquement SES propres RDV avec le nom de SON médecin
    const [rows] = await db.query(
      `SELECT a.*,
              up.name AS patient_name,
              um.name AS medecin_name
       FROM appointments a
       JOIN patients p   ON a.patient_id = p.id
       JOIN users up     ON p.user_id = up.id
       LEFT JOIN users um ON p.medecin_id = um.id
       WHERE p.user_id = ?
       ORDER BY a.date DESC`,
      [userId]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { date, notes } = req.body;
    const user_id = req.user.id;

    const [patients] = await db.query(
      'SELECT id FROM patients WHERE user_id = ?', [user_id]
    );

    if (patients.length === 0) {
      return res.status(404).json({ message: 'Profil patient introuvable. Contactez votre médecin.' });
    }

    const patient_id = patients[0].id;

    await db.query(
      'INSERT INTO appointments (patient_id, date, notes) VALUES (?, ?, ?)',
      [patient_id, date, notes]
    );

    res.status(201).json({ message: 'RDV demandé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

router.put('/:id', verifyDoctor, async (req, res) => {
  try {
    const { status, notes } = req.body;
    await db.query(
      'UPDATE appointments SET status = ?, notes = ? WHERE id = ?',
      [status, notes, req.params.id]
    );
    res.json({ message: 'RDV mis a jour' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

module.exports = router;