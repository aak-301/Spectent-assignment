const machineService = require('../services/machineService');
const asyncHandler = require('../middlewares/asyncHandler');

// GET /machines
exports.getAllMachines = asyncHandler(async (req, res) => {
  const machines = await machineService.getAllMachines();
  res.json(machines);
});

// POST /machines
exports.createMachine = asyncHandler(async (req, res) => {
  const machine = await machineService.createMachine(req.body);
  res.status(201).json(machine);
});

// GET /machines/:id
exports.getMachineById = asyncHandler(async (req, res) => {
  const machine = await machineService.getMachineById(req.params.id);
  res.json(machine);
});
