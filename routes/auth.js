const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../services/db');
require('dotenv').config();

// Inscription
router.post('/register', async (req, res) => {
  try {
    const { name, phone, role, password } = req.body;
    
    // Vérifier si l'utilisateur existe déjà
    const [existing] = await db.query(
      'SELECT * FROM users WHERE phone = ?', [phone]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Ce numéro existe déjà' });
    }

    // Chiffrer le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const [result] = await db.query(
      'INSERT INTO users (name, phone, role, password) VALUES (?, ?, ?, ?)',
      [name, phone, role, hashedPassword]
    );

    const userId = result.insertId;

    // Créer le profil patient automatiquement
    if (role === 'patient') {
      await db.query('INSERT INTO patients (user_id) VALUES (?)', [userId]);
    }

    res.status(201).json({
      message: 'Compte créé avec succès',
      userId
    });

  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

// Connexion
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Chercher l'utilisateur
    const [users] = await db.query(
      'SELECT * FROM users WHERE phone = ?', [phone]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    const user = users[0];

    // Vérifier le mot de passe
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: 'Mot de passe incorrect' });
    }

    // Créer le token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
});

module.exports = router;