const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db'); // <-- ajusta esta ruta a donde esté tu archivo del pool

const router = express.Router();

// POST /api/auth/register -> guarda en MySQL con contraseña encriptada
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const cleanName = name?.trim();
    const cleanEmail = email?.trim().toLowerCase();
    const cleanRole = role === 'gerente' ? 'gerente' : 'cliente';

    if (!cleanName || !cleanEmail || !password || password.length < 4) {
      return res.status(400).json({
        ok: false,
        message: 'Completa nombre, correo y una contraseña de al menos 4 caracteres.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
      [cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        ok: false,
        message: 'Ya existe un usuario registrado con ese correo.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO usuarios (name, email, password, role) VALUES (?, ?, ?, ?)',
      [cleanName, cleanEmail, hashedPassword, cleanRole]
    );

    const user = {
      id: result.insertId,
      name: cleanName,
      email: cleanEmail,
      role: cleanRole,
    };

    return res.status(201).json({
      ok: true,
      user,
      token: `db_token_${user.id}_${Date.now()}`,
    });
  } catch (error) {
    console.error('Error en POST /api/auth/register:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno al registrar el usuario.',
    });
  }
});

// POST /api/auth/login -> valida contra MySQL usando bcrypt.compare
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Ingresa tu correo y contraseña.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password, role FROM usuarios WHERE email = ? LIMIT 1',
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        ok: false,
        message: 'Correo o contraseña incorrectos.',
      });
    }

    const dbUser = rows[0];
    const isMatch = await bcrypt.compare(password, dbUser.password);

    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        message: 'Correo o contraseña incorrectos.',
      });
    }

    const safeUser = {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
    };

    return res.json({
      ok: true,
      user: safeUser,
      token: `db_token_${safeUser.id}_${Date.now()}`,
    });
  } catch (error) {
    console.error('Error en POST /api/auth/login:', error);
    return res.status(500).json({
      ok: false,
      message: 'Error interno al iniciar sesión.',
    });
  }
});

module.exports = router;