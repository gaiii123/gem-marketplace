import express from 'express';
import { registerCustomer, registerSeller, login } from '../controllers/authController.js';

const router = express.Router();

// Route hits the controller, which hits the database
router.post('/register/customer', registerCustomer);
router.post('/register/seller', registerSeller);
router.post('/login', login);

export default router;