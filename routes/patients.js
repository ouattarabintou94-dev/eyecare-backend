const express = require('express');
const router = express.Router();
const db = require('../services/db');
const bcrypt = require('bcryptjs');
const { verifyToken, verifyDoctor } = require('../middleware/auth');

router.get('/', verifyDoctor, async (req, res) => {
  try {
    const medecin_id = req.user.id;
    const [patients] = await db.query(
      `SELECT p.*, u.name, u.phone
       FROM patients p
       JOIN users u ON p.user_id = u.id
       WHERE p.medecin_id = ?`,
      [medecin_id]
    );
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const [patients] = await db.query(
      'SELECT p.*, u.name, u.phone FROM patients p JOIN users u ON p.user_id = u.id WHERE p.id = ?',
      [req.params.id]
    );
    if (patients.length === 0) {
      return res.status(404).json({ message: 'Patient non trouve' });
    }
    res.json(patients[0]);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

router.post('/', verifyDoctor, async (req, res) => {
  try {
    const { name, phone, pathology, age } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: 'Nom et téléphone requis' });
    }

    // Vérifier si le numéro existe déjà
    const [existing] = await db.query('SELECT id FROM users WHERE phone = ?', [phone]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Ce numéro de téléphone existe déjà' });
    }

    // Créer le compte utilisateur avec mot de passe temporaire
    const tempPassword = await bcrypt.hash('eyecare123', 10);
    const [userResult] = await db.query(
      'INSERT INTO users (name, phone, role, password) VALUES (?, ?, ?, ?)',
      [name, phone, 'patient', tempPassword]
    );

    // Créer le profil patient lié au médecin connecté
    const medecin_id = req.user.id;
    await db.query(
      'INSERT INTO patients (user_id, medecin_id, pathology, age) VALUES (?, ?, ?, ?)',
      [userResult.insertId, medecin_id, pathology || null, age || null]
    );

    res.status(201).json({ message: 'Patient ajouté avec succès' });
  } catch (error) {
    console.error('Erreur ajout patient:', error.message);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

module.exports = router;