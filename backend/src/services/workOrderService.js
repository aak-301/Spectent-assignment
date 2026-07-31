const { Op } = require('sequelize');
const { WorkOrder, Machine, Engineer } = require('../models');
const { NotFoundError, BadRequestError } = require('../utils/errors');

class WorkOrderService {
  /**
   * Create a new work order.
   */
  async createWorkOrder(data) {
    const {
      machine_id,
      engineer_id,
      title,
      description,
      priority,
      estimated_hours,
      scheduled_date
    } = data;

    // Validate resource existence
    const machine = await Machine.findByPk(machine_id);
    if (!machine) {
      throw new NotFoundError(`Machine with ID ${machine_id} not found`);
    }

    const engineer = await Engineer.findByPk(engineer_id);
    if (!engineer) {
      throw new NotFoundError(`Engineer with ID ${engineer_id} not found`);
    }

    // Auto-generate sequence code for work_order_no (e.g. '1', '2', '3')
    const maxOrder = await WorkOrder.findOne({
      order: [['id', 'DESC']]
    });
    let nextNum = 1;
    if (maxOrder && maxOrder.work_order_no) {
      const val = parseInt(maxOrder.work_order_no, 10);
      if (!isNaN(val)) {
        nextNum = val + 1;
      } else {
        nextNum = maxOrder.id + 1;
      }
    }
    const work_order_no = String(nextNum);

    const workOrder = await WorkOrder.create({
      work_order_no,
      machine_id,
      engineer_id,
      title,
      description,
      priority,
      status: 'Open',
      estimated_hours: parseFloat(estimated_hours),
      actual_hours: 0.00,
      scheduled_date,
      created_date: new Date()
    });

    return await this.getWorkOrderById(workOrder.id);
  }

  /**
   * Fetch all work orders based on search & filter parameters.
   */
  async getAllWorkOrders(params = {}) {
    const { status, priority, machine, engineer, fromDate, toDate, search } = params;
    const whereClause = {};

    if (status) {
      whereClause.status = status;
    }

    if (priority) {
      whereClause.priority = priority;
    }

    if (engineer) {
      whereClause.engineer_id = engineer;
    }

    if (fromDate || toDate) {
      whereClause.scheduled_date = {};
      if (fromDate) {
        whereClause.scheduled_date[Op.gte] = fromDate;
      }
      if (toDate) {
        whereClause.scheduled_date[Op.lte] = toDate;
      }
    }

    if (search) {
      whereClause.work_order_no = {
        [Op.iLike]: `%${search}%`
      };
    }

    const machineInclude = {
      model: Machine,
      as: 'machine'
    };

    if (machine) {
      if (!isNaN(machine)) {
        whereClause.machine_id = parseInt(machine, 10);
      } else {
        machineInclude.where = {
          machine_code: machine
        };
      }
    }

    return await WorkOrder.findAll({
      where: whereClause,
      include: [
        machineInclude,
        { model: Engineer, as: 'engineer' }
      ],
      order: [['id', 'DESC']]
    });
  }

  /**
   * Fetch details of a single work order by ID.
   */
  async getWorkOrderById(id) {
    const workOrder = await WorkOrder.findByPk(id, {
      include: [
        { model: Machine, as: 'machine' },
        { model: Engineer, as: 'engineer' }
      ]
    });

    if (!workOrder) {
      throw new NotFoundError(`Work order with ID ${id} not found`);
    }

    return workOrder;
  }

  /**
   * Update work order details applying business constraints.
   */
  async updateWorkOrder(id, data) {
    const workOrder = await WorkOrder.findByPk(id);
    if (!workOrder) {
      throw new NotFoundError(`Work order with ID ${id} not found`);
    }

    // 1. Business Rule: Cancelled work orders cannot be edited
    if (workOrder.status === 'Cancelled') {
      throw new BadRequestError('Cancelled work orders cannot be edited');
    }

    const updates = {};
    const { status, engineer_id, actual_hours, completed_date } = data;

    // 2. Validate & set actual_hours
    if (actual_hours !== undefined) {
      const actHours = parseFloat(actual_hours);
      if (actHours < 0) {
        throw new BadRequestError('Actual hours cannot be negative');
      }
      updates.actual_hours = actHours;
    }

    // 3. Validate & set status
    if (status) {
      updates.status = status;
    }

    // 4. Business Rule: completed_date is required if status is Completed
    const finalStatus = status || workOrder.status;
    if (finalStatus === 'Completed') {
      const finalCompletedDate = completed_date || workOrder.completed_date;
      if (!finalCompletedDate) {
        throw new BadRequestError('Completion date is required if status is set to Completed');
      }
      updates.completed_date = finalCompletedDate;
    } else {
      // Clear completion date if reverting from Completed
      if (status && status !== 'Completed') {
        updates.completed_date = null;
      }
    }

    // 5. Reassign Engineer verification
    if (engineer_id !== undefined) {
      const engineer = await Engineer.findByPk(engineer_id);
      if (!engineer) {
        throw new NotFoundError(`Engineer with ID ${engineer_id} not found`);
      }
      updates.engineer_id = engineer_id;
    }

    await workOrder.update(updates);
    return await this.getWorkOrderById(id);
  }

  /**
   * Delete work order by ID.
   */
  async deleteWorkOrder(id) {
    const workOrder = await WorkOrder.findByPk(id);
    if (!workOrder) {
      throw new NotFoundError(`Work order with ID ${id} not found`);
    }
    await workOrder.destroy();
    return { message: 'Work order deleted successfully' };
  }
}

module.exports = new WorkOrderService();
