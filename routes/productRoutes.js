const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct,
  patchProduct, deleteProduct, hardDeleteProduct,
  addReview, deleteReview, bulkUpdate, getProductStats,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getProducts);
router.get('/stats', protect, authorize('admin'), getProductStats);
router.get('/:id', getProduct);

// Admin routes
router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), updateProduct);
router.patch('/bulk', protect, authorize('admin'), bulkUpdate);
router.patch('/:id', protect, authorize('admin'), patchProduct);
router.delete('/:id/permanent', protect, authorize('admin'), hardDeleteProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

// Review routes (authenticated users)
router.post('/:id/reviews', protect, addReview);
router.delete('/:id/reviews/:reviewId', protect, deleteReview);

module.exports = router;
