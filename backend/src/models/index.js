const { sequelize } = require('../config/database');
const Machine = require('./Machine');
const Engineer = require('./Engineer');
const WorkOrder = require('./WorkOrder');

// Establish associations
Machine.hasMany(WorkOrder, { foreignKey: 'machine_id', as: 'workOrders' });
WorkOrder.belongsTo(Machine, { foreignKey: 'machine_id', as: 'machine' });

Engineer.hasMany(WorkOrder, { foreignKey: 'engineer_id', as: 'workOrders' });
WorkOrder.belongsTo(Engineer, { foreignKey: 'engineer_id', as: 'engineer' });

module.exports = {
  sequelize,
  Machine,
  Engineer,
  WorkOrder
};
