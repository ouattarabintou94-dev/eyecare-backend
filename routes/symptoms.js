const express = require('express');
const router = express.Router();
const db = require('../services/db');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, async (req, res) => {
  try {
    const [symptoms] = await db.query('SELECT * FROM symptoms ORDER BY created_at DESC');
    res.json(symptoms);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const { answers, alert_level } = req.body;
    const user_id = req.user.id;

    const [patients] = await db.query(
      'SELECT id FROM patients WHERE user_id = ?', [user_id]
    );

    if (patients.length === 0) {
      return res.status(404).json({ message: 'Patient non trouve' });
    }

    const patient_id = patients[0].id;

    await db.query(
      'INSERT INTO symptoms (patient_id, answers, alert_level) VALUES (?, ?, ?)',
      [patient_id, JSON.stringify(answers), alert_level]
    );

    if (alert_level >= 2) {
      await db.query(
        'INSERT INTO alerts (patient_id, level) VALUES (?, ?)',
        [patient_id, alert_level]
      );
    }

    res.status(201).json({ message: 'Symptomes enregistres', alert_level });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

module.exports = router;