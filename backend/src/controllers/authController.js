import db from '../config/db.js';

// REGISTER CUSTOMER
export const registerCustomer = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // 1. Check if email already exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // 2. Insert new customer
    await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, password, 'customer']
    );

    res.json({ success: true, message: 'Customer registered successfully' });
  } catch (err) {
    console.error('Customer Registration Error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// REGISTER SELLER
export const registerSeller = async (req, res) => {
  const { name, email, password, businessName, phone, bio } = req.body;

  try {
    // 1. Check if email already exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // 2. Insert new seller with 'pending' status
    await db.query(
      `INSERT INTO users 
      (name, email, password, role, businessName, phone, bio, sellerStatus) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, password, 'seller', businessName, phone, bio, 'pending']
    );

    res.json({ success: true, message: 'Seller application submitted successfully' });
  } catch (err) {
    console.error('Seller Registration Error:', err);
    res.status(500).json({ message: 'Server error during application' });
  }
};

// UNIFIED LOGIN (Handles Admin, Seller, and Customer)
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find the user by email and password
    const [rows] = await db.query(
      'SELECT id, name, email, role, sellerStatus, businessName FROM users WHERE email = ? AND password = ?',
      [email, password]
    );

    // 2. Handle invalid credentials
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = rows[0];

    // 3. (Optional but recommended) Prevent rejected sellers from logging in
    if (user.role === 'seller' && user.sellerStatus === 'rejected') {
      return res.status(403).json({ message: 'Your seller application was rejected. Please contact support.' });
    }

    // 4. Send success response with the user data so React can route them
    res.json({ 
      success: true, 
      token: 'demo-token-12345', // In production, replace with jsonwebtoken (JWT)
      user: user 
    });

  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
};