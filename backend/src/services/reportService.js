const { Op } = require('sequelize');
const { sequelize, WorkOrder, Engineer, Machine } = require('../models');

class ReportService {
  /**
   * Generates dashboard report aggregation details.
   */
  async getDashboardReports() {
    // 1. Group work orders by status
    const statusCountsRaw = await WorkOrder.findAll({
      attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['status']
    });

    const byStatus = {
      Open: 0,
      Assigned: 0,
      'In Progress': 0,
      Completed: 0,
      Cancelled: 0
    };

    statusCountsRaw.forEach(item => {
      const status = item.getDataValue('status');
      const count = parseInt(item.getDataValue('count'), 10);
      byStatus[status] = count;
    });

    // 2. Group work orders by engineer
    const engineerCountsRaw = await WorkOrder.findAll({
      attributes: [
        [sequelize.col('engineer.name'), 'name'],
        [sequelize.fn('COUNT', sequelize.col('WorkOrder.id')), 'count']
      ],
      include: [
        {
          model: Engineer,
          as: 'engineer',
          attributes: []
        }
      ],
      group: ['engineer.id', 'engineer.name'],
      raw: true
    });

    const byEngineer = engineerCountsRaw.map(item => ({
      name: item.name || 'Unassigned',
      count: parseInt(item.count, 10)
    }));

    // 3. Average completion time (for Completed status)
    const completedOrders = await WorkOrder.findAll({
      where: {
        status: 'Completed',
        completed_date: { [Op.ne]: null }
      },
      attributes: ['created_date', 'completed_date'],
      raw: true
    });

    let totalMs = 0;
    completedOrders.forEach(order => {
      const created = new Date(order.created_date);
      const completed = new Date(order.completed_date);
      const diff = completed - created;
      if (diff > 0) totalMs += diff;
    });

    const averageCompletionTimeHours = completedOrders.length > 0
      ? parseFloat((totalMs / (1000 * 60 * 60 * completedOrders.length)).toFixed(2))
      : 0;

    // 4. Critical active work orders list
    const criticalOrders = await WorkOrder.findAll({
      where: {
        priority: 'Critical',
        status: {
          [Op.notIn]: ['Completed', 'Cancelled']
        }
      },
      include: [
        { model: Machine, as: 'machine' },
        { model: Engineer, as: 'engineer' }
      ],
      order: [['id', 'DESC']]
    });

    return {
      byStatus,
      byEngineer,
      averageCompletionTimeHours,
      criticalOrders
    };
  }
}

module.exports = new ReportService();
