const reportService = require('../services/reportService');
const asyncHandler = require('../middlewares/asyncHandler');

// GET /reports/dashboard
exports.getDashboardReports = asyncHandler(async (req, res) => {
  const reports = await reportService.getDashboardReports();
  res.json(reports);
});
