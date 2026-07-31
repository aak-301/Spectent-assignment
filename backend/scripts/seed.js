const { sequelize, Machine, Engineer, WorkOrder } = require('../src/models');

async function seed() {
  try {
    // Reset database completely for seeding
    await sequelize.sync({ force: true });
    console.log('Database tables cleared and recreated.');

    // 1. Seed Machines
    const machines = await Machine.bulkCreate([
      { machine_code: 'MCH-001', machine_name: 'Hydraulic Press', plant: 'Plant A', location: 'Assembly Line 1', status: 'Running' },
      { machine_code: 'MCH-002', machine_name: 'CNC Machine', plant: 'Plant A', location: 'Assembly Line 2', status: 'Running' },
      { machine_code: 'MCH-003', machine_name: 'Industrial Boiler', plant: 'Plant B', location: 'Boiler Room 1', status: 'Under Maintenance' },
      { machine_code: 'MCH-004', machine_name: 'Conveyor Belt', plant: 'Plant C', location: 'Packaging Area', status: 'Stopped' }
    ]);
    console.log(`${machines.length} machines seeded.`);

    // 2. Seed Engineers
    const engineers = await Engineer.bulkCreate([
      { name: 'Rajesh Sharma', email: 'rajesh.sharma@example.com', department: 'Mechanical', phone: '+919876543210' },
      { name: 'Priya Patel', email: 'priya.patel@example.com', department: 'Electrical', phone: '+919812345678' },
      { name: 'Amit Verma', email: 'amit.verma@example.com', department: 'Automation', phone: '+919012345678' }
    ]);
    console.log(`${engineers.length} engineers seeded.`);

    // 3. Seed Work Orders
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(today.getDate() + 2);

    const workOrders = await WorkOrder.bulkCreate([
      {
        work_order_no: '1',
        machine_id: machines[0].id,
        engineer_id: engineers[0].id,
        title: 'Hydraulic Seals Replacement',
        description: 'Replace leaking seals on hydraulic cylinder A-3.',
        priority: 'High',
        status: 'Open',
        estimated_hours: 4.5,
        actual_hours: 0,
        scheduled_date: tomorrow.toISOString().split('T')[0]
      },
      {
        work_order_no: '2',
        machine_id: machines[1].id,
        engineer_id: engineers[1].id,
        title: 'CNC Calibration',
        description: 'Perform standard monthly axis calibration.',
        priority: 'Medium',
        status: 'Assigned',
        estimated_hours: 2.0,
        actual_hours: 0,
        scheduled_date: today.toISOString().split('T')[0]
      },
      {
        work_order_no: '3',
        machine_id: machines[2].id,
        engineer_id: engineers[2].id,
        title: 'Boiler Valve Leak Fix',
        description: 'Inspect and replace valve check-valve on the main steam pipe.',
        priority: 'Critical',
        status: 'In Progress',
        estimated_hours: 3.0,
        actual_hours: 1.5,
        scheduled_date: today.toISOString().split('T')[0]
      },
      {
        work_order_no: '4',
        machine_id: machines[0].id,
        engineer_id: engineers[0].id,
        title: 'Emergency Hose Repair',
        description: 'Repaired ruptured high-pressure hose on the hydraulic press.',
        priority: 'Critical',
        status: 'Completed',
        estimated_hours: 1.5,
        actual_hours: 2.0,
        scheduled_date: today.toISOString().split('T')[0],
        created_date: new Date(today.getTime() - 4 * 60 * 60 * 1000), // 4 hours ago
        completed_date: new Date()
      },
      {
        work_order_no: '5',
        machine_id: machines[3].id,
        engineer_id: engineers[1].id,
        title: 'Routine Belt Lubrication',
        description: 'Lubricate all rollers and verify belt alignment.',
        priority: 'Low',
        status: 'Cancelled',
        estimated_hours: 1.0,
        actual_hours: 0,
        scheduled_date: dayAfter.toISOString().split('T')[0]
      }
    ]);
    console.log(`${workOrders.length} work orders seeded.`);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
