const express = require('express');
const router = express.Router();
const { getDeals, getPipeline, getDeal, createDeal, updateDeal, deleteDeal } = require('../controllers/dealController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getDeals);
router.get('/pipeline', getPipeline);
router.get('/:id', getDeal);
router.post('/', createDeal);
router.put('/:id', updateDeal);
router.delete('/:id', authorize('admin', 'manager'), deleteDeal);

module.exports = router;
