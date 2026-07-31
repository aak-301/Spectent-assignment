const { Engineer } = require('../models');
const { BadRequestError } = require('../utils/errors');

class EngineerService {
  async getAllEngineers() {
    return await Engineer.findAll({ order: [['id', 'ASC']] });
  }

  async createEngineer(engineerData) {
    const { name, email, department, phone } = engineerData;

    const existing = await Engineer.findOne({ where: { email } });
    if (existing) {
      throw new BadRequestError(`Engineer with email '${email}' already exists`);
    }

    return await Engineer.create({
      name,
      email,
      department,
      phone
    });
  }
}

module.exports = new EngineerService();
