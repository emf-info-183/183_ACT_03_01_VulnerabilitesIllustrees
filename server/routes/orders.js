import express from 'express';
import OrderController from '../Controllers/OrderController.js';

const router = express.Router();

router.post('/orders', OrderController.create);
router.get('/orders/:id', OrderController.findById);
router.get('/orders', OrderController.list);
router.delete('/orders/:id', OrderController.delete);

export default router;
