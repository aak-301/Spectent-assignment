const engineerService = require('../services/engineerService');
const asyncHandler = require('../middlewares/asyncHandler');

// GET /engineers
exports.getAllEngineers = asyncHandler(async (req, res) => {
  const engineers = await engineerService.getAllEngineers();
  res.json(engineers);
});

// POST /engineers
exports.createEngineer = asyncHandler(async (req, res) => {
  const engineer = await engineerService.createEngineer(req.body);
  res.status(201).json(engineer);
});
