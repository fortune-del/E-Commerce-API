const express = require('express');

// ─── Auth Router ──────────────────────────────────────────────────────────────
const authRouter = express.Router();
const { register, login, getMe, updateMe, changePassword, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', protect, logout);
authRouter.get('/me', protect, getMe);
authRouter.put('/me', protect, updateMe);
authRouter.put('/password', protect, changePassword);

// ─── Order Router ─────────────────────────────────────────────────────────────
const orderRouter = express.Router();
const { createOrder, getOrders, getOrder, markAsPaid, updateOrderStatus, cancelOrder } = require('../controllers/orderController');
const { authorize } = require('../middleware/auth');

orderRouter.use(protect); // all order routes require login
orderRouter.post('/', createOrder);
orderRouter.get('/', getOrders);
orderRouter.get('/:id', getOrder);
orderRouter.put('/:id/pay', markAsPaid);
orderRouter.put('/:id/status', authorize('admin'), updateOrderStatus);
orderRouter.delete('/:id', cancelOrder);

module.exports = { authRouter, orderRouter };
