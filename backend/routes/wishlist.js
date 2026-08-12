const express = require('express');
const router = express.Router();
const { getWishlist, addToWishlist, removeFromWishlist, checkWishlist } = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getWishlist);
router.post('/', addToWishlist);
router.get('/check/:product_id', checkWishlist);
router.delete('/:product_id', removeFromWishlist);

module.exports = router;
