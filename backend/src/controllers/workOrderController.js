const workOrderService = require('../services/workOrderService');
const asyncHandler = require('../middlewares/asyncHandler');

// POST /work-orders
exports.createWorkOrder = asyncHandler(async (req, res) => {
  const workOrder = await workOrderService.createWorkOrder(req.body);
  res.status(201).json(workOrder);
});

// GET /work-orders
exports.getAllWorkOrders = asyncHandler(async (req, res) => {
  const workOrders = await workOrderService.getAllWorkOrders(req.query);
  res.json(workOrders);
});

// GET /work-orders/:id
exports.getWorkOrderById = asyncHandler(async (req, res) => {
  const workOrder = await workOrderService.getWorkOrderById(req.params.id);
  res.json(workOrder);
});

// PUT /work-orders/:id
exports.updateWorkOrder = asyncHandler(async (req, res) => {
  const updatedWorkOrder = await workOrderService.updateWorkOrder(req.params.id, req.body);
  res.json(updatedWorkOrder);
});

// DELETE /work-orders/:id
exports.deleteWorkOrder = asyncHandler(async (req, res) => {
  const result = await workOrderService.deleteWorkOrder(req.params.id);
  res.json(result);
});
