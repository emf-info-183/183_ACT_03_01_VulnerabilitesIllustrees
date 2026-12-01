import express from 'express';
import ProductController from '../Controllers/ProductController.js';

const router = express.Router();

router.get('/products', ProductController.list);
router.get('/products/:id', ProductController.findById);
router.get('/products/:id/comments', ProductController.listComments);
router.post('/products/:id/comments', ProductController.addComment);

export default router;
