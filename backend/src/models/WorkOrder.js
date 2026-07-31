const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WorkOrder = sequelize.define('WorkOrder', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  work_order_no: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  machine_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  engineer_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  priority: {
    type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
    allowNull: false,
    defaultValue: 'Medium'
  },
  status: {
    type: DataTypes.ENUM('Open', 'Assigned', 'In Progress', 'Completed', 'Cancelled'),
    allowNull: false,
    defaultValue: 'Open'
  },
  estimated_hours: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  actual_hours: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00
  },
  created_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.fn('NOW')
  },
  scheduled_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  completed_date: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'work_orders'
});

module.exports = WorkOrder;
