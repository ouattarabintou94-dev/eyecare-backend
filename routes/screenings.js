const express = require('express');
const router = express.Router();
const db = require('../services/db');
const { verifyToken, verifyDoctor } = require('../middleware/auth');

// Tous les dépistages (médecin)
router.get('/', verifyDoctor, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, u.name as patient_name
       FROM screenings s
       JOIN patients p ON s.patient_id = p.id
       JOIN users u ON p.user_id = u.id
       ORDER BY s.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Dépistages d'un patient
router.get('/mine', verifyToken, async (req, res) => {
  try {
    const [patients] = await db.query(
      'SELECT id FROM patients WHERE user_id = ?', [req.user.id]
    );
    if (patients.length === 0) {
      return res.json([]);
    }
    const [rows] = await db.query(
      'SELECT * FROM screenings WHERE patient_id = ? ORDER BY created_at DESC',
      [patients[0].id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Enregistrer un résultat de dépistage
router.post('/', verifyToken, async (req, res) => {
  try {
    const { score, total, result, details } = req.body;
    const uid = req.user.id;

    const [patients] = await db.query(
      'SELECT id FROM patients WHERE user_id = ?', [uid]
    );
    if (patients.length === 0) {
      return res.status(404).json({ message: 'Profil patient introuvable' });
    }

    await db.query(
      'INSERT INTO screenings (patient_id, score, total, result, details) VALUES (?, ?, ?, ?, ?)',
      [patients[0].id, score, total, result, JSON.stringify(details)]
    );

    res.status(201).json({ message: 'Résultat enregistré' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

module.exports = router;
