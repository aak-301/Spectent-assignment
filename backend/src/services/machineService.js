const { Machine } = require('../models');
const { NotFoundError, BadRequestError } = require('../utils/errors');

class MachineService {
  async getAllMachines() {
    return await Machine.findAll({ order: [['id', 'ASC']] });
  }

  async getMachineById(id) {
    const machine = await Machine.findByPk(id);
    if (!machine) {
      throw new NotFoundError(`Machine with ID ${id} not found`);
    }
    return machine;
  }

  async createMachine(machineData) {
    const { machine_code, machine_name, plant, location, status } = machineData;

    const existing = await Machine.findOne({ where: { machine_code } });
    if (existing) {
      throw new BadRequestError(`Machine code '${machine_code}' is already registered`);
    }

    return await Machine.create({
      machine_code,
      machine_name,
      plant,
      location,
      status: status || 'Running'
    });
  }
}

module.exports = new MachineService();
