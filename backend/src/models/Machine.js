const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Machine = sequelize.define('Machine', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  machine_code: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  machine_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  plant: {
    type: DataTypes.STRING,
    allowNull: false
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Running'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.fn('NOW')
  }
}, {
  tableName: 'machines'
});

module.exports = Machine;
