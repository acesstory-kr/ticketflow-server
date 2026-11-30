const router = require('express').Router();
const c = require('../controllers/performanceController');
const admin = require('../middleware/requireAdminKey');
router.get('/',c.getPerformances);
router.get('/:id',c.getPerformance);
router.post('/',admin,c.createPerformance);
router.patch('/:id',admin,c.updatePerformance);
router.delete('/:id',admin,c.deletePerformance);
module.exports = router;
