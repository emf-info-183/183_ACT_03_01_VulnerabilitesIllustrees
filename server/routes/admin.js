import express from 'express';
import AdminController from '../Controllers/AdminController.js';

const router = express.Router();

router.get('/admin/orders', AdminController.listOrders);
router.delete('/admin/orders/:id', AdminController.deleteOrder);
router.get('/admin/users', AdminController.listUsers);
router.delete('/admin/users/:id', AdminController.deleteUser);
router.delete('/admin/comments/:id', AdminController.deleteComment);

export default router;
