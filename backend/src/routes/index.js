const express = require('express');
const router = express.Router();

const machineController = require('../controllers/machineController');
const engineerController = require('../controllers/engineerController');
const workOrderController = require('../controllers/workOrderController');
const reportController = require('../controllers/reportController');

const { validateCreateWorkOrder, validateUpdateWorkOrder } = require('../middlewares/validator');

// 1. Machine Routes
router.get('/machines', machineController.getAllMachines);
router.post('/machines', machineController.createMachine);
router.get('/machines/:id', machineController.getMachineById);

// 2. Engineer Routes
router.get('/engineers', engineerController.getAllEngineers);
router.post('/engineers', engineerController.createEngineer);

// 3. Work Order Routes
router.post('/work-orders', validateCreateWorkOrder, workOrderController.createWorkOrder);
router.get('/work-orders', workOrderController.getAllWorkOrders);
router.get('/work-orders/:id', workOrderController.getWorkOrderById);
router.put('/work-orders/:id', validateUpdateWorkOrder, workOrderController.updateWorkOrder);
router.delete('/work-orders/:id', workOrderController.deleteWorkOrder);

// 4. Report Routes
router.get('/reports/dashboard', reportController.getDashboardReports);

module.exports = router;
