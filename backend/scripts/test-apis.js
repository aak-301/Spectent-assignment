require('dotenv').config();
const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

const green = '\x1b[32m';
const red = '\x1b[31m';
const reset = '\x1b[0m';
const yellow = '\x1b[33m';
const blue = '\x1b[34m';

let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`${green}✓ PASS:${reset} ${message}`);
    return true;
  } else {
    console.error(`${red}✗ FAIL:${reset} ${message}`);
    return false;
  }
}

async function runTests() {
  console.log(`\n${blue}================================================================${reset}`);
  console.log(`${blue}              STARTING API INTEGRATION TESTS                    ${reset}`);
  console.log(`              Target Base URL: ${BASE_URL}`);
  console.log(`${blue}================================================================${reset}\n`);

  try {
    // ----------------------------------------------------
    // Test 1: GET /machines
    // ----------------------------------------------------
    console.log(`${yellow}[Test Phase 1]: Machine Endpoints${reset}`);
    const resGetMachines = await fetch(`${BASE_URL}/machines`);
    assert(resGetMachines.status === 200, 'GET /machines returns 200 OK');
    const machines = await resGetMachines.json();
    assert(Array.isArray(machines), 'GET /machines returns an array');
    assert(machines.length > 0, `GET /machines returned ${machines.length} machines`);

    // ----------------------------------------------------
    // Test 2: POST /machines
    // ----------------------------------------------------
    const machineCode = `MCH-T-${Date.now().toString().slice(-4)}`;
    const newMachinePayload = {
      machine_code: machineCode,
      machine_name: 'Test Drill Press',
      plant: 'Plant T',
      location: 'Test Bay 1',
      status: 'Running'
    };
    const resPostMachine = await fetch(`${BASE_URL}/machines`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMachinePayload)
    });
    assert(resPostMachine.status === 201, 'POST /machines returns 201 Created');
    const createdMachine = await resPostMachine.json();
    assert(createdMachine.machine_code === machineCode, 'POST /machines returns correct machine code');
    assert(createdMachine.id !== undefined, 'POST /machines returns created machine ID');

    // ----------------------------------------------------
    // Test 3: GET /machines/:id
    // ----------------------------------------------------
    const resGetMachineById = await fetch(`${BASE_URL}/machines/${createdMachine.id}`);
    assert(resGetMachineById.status === 200, `GET /machines/${createdMachine.id} returns 200 OK`);
    const fetchedMachine = await resGetMachineById.json();
    assert(fetchedMachine.machine_name === 'Test Drill Press', 'GET /machines/:id returns correct machine info');


    // ----------------------------------------------------
    // Test 4: GET /engineers & POST /engineers
    // ----------------------------------------------------
    console.log(`\n${yellow}[Test Phase 2]: Engineer Endpoints${reset}`);
    const resGetEngineers = await fetch(`${BASE_URL}/engineers`);
    assert(resGetEngineers.status === 200, 'GET /engineers returns 200 OK');
    const engineers = await resGetEngineers.json();
    assert(Array.isArray(engineers), 'GET /engineers returns an array');

    const email = `engineer.test.${Date.now()}@example.com`;
    const resPostEngineer = await fetch(`${BASE_URL}/engineers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Testy McTester',
        email: email,
        department: 'Testing Department',
        phone: '+9999999999'
      })
    });
    assert(resPostEngineer.status === 201, 'POST /engineers returns 201 Created');
    const createdEngineer = await resPostEngineer.json();
    assert(createdEngineer.email === email, 'POST /engineers returns correct email');


    // ----------------------------------------------------
    // Test 5: POST /work-orders Validation & Creation
    // ----------------------------------------------------
    console.log(`\n${yellow}[Test Phase 3]: Work Order Creation & Validations${reset}`);
    
    // Test 5a: Validation failure on missing fields
    const resWOFail1 = await fetch(`${BASE_URL}/work-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Invalid Order' })
    });
    assert(resWOFail1.status === 400, 'POST /work-orders returns 400 on missing fields');
    const failJson1 = await resWOFail1.json();
    assert(failJson1.error.includes('required'), 'Missing fields error message returned');

    // Test 5b: Validation failure on negative estimated_hours
    const resWOFail2 = await fetch(`${BASE_URL}/work-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        machine_id: createdMachine.id,
        engineer_id: createdEngineer.id,
        title: 'Past repair',
        description: 'Negative hours test',
        priority: 'High',
        estimated_hours: -2,
        scheduled_date: '2028-12-31'
      })
    });
    assert(resWOFail2.status === 400, 'POST /work-orders returns 400 on negative estimated hours');

    // Test 5c: Validation failure on past scheduled_date
    const resWOFail3 = await fetch(`${BASE_URL}/work-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        machine_id: createdMachine.id,
        engineer_id: createdEngineer.id,
        title: 'Past repair',
        description: 'Past date test',
        priority: 'High',
        estimated_hours: 3.5,
        scheduled_date: '2020-01-01' // Past date
      })
    });
    assert(resWOFail3.status === 400, 'POST /work-orders returns 400 on past scheduled date');

    // Test 5d: Successful creation
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const validDateStr = tomorrow.toISOString().split('T')[0];

    const validWO = {
      machine_id: createdMachine.id,
      engineer_id: createdEngineer.id,
      title: 'Calibration of Test Drill Press',
      description: 'Fully calibrate the drill press spindle alignment.',
      priority: 'High',
      estimated_hours: 3.5,
      scheduled_date: validDateStr
    };

    const resPostWO = await fetch(`${BASE_URL}/work-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validWO)
    });
    assert(resPostWO.status === 201, 'POST /work-orders returns 201 Created on valid payload');
    const createdWO = await resPostWO.json();
    assert(createdWO.work_order_no !== undefined, `POST /work-orders auto-generates work order no: ${createdWO.work_order_no}`);
    assert(createdWO.status === 'Open', 'New work orders default to status "Open"');


    // ----------------------------------------------------
    // Test 6: GET /work-orders Filters & Get Single
    // ----------------------------------------------------
    console.log(`\n${yellow}[Test Phase 4]: Work Order Retrievals & Filters${reset}`);
    const resGetWOs = await fetch(`${BASE_URL}/work-orders?status=Open&priority=High`);
    assert(resGetWOs.status === 200, 'GET /work-orders with status/priority filter returns 200');
    const filteredWOs = await resGetWOs.json();
    assert(filteredWOs.length > 0, 'Filtered work orders return list containing new order');
    assert(filteredWOs[0].status === 'Open' && filteredWOs[0].priority === 'High', 'Returned work orders match query criteria');

    // Get Single Work Order
    const resGetWOById = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`);
    assert(resGetWOById.status === 200, `GET /work-orders/${createdWO.id} returns 200`);
    const fetchedWO = await resGetWOById.json();
    assert(fetchedWO.title === validWO.title, 'Fetched work order has correct title');
    assert(fetchedWO.machine !== undefined, 'Fetched work order includes relation object "machine"');
    assert(fetchedWO.engineer !== undefined, 'Fetched work order includes relation object "engineer"');


    // ----------------------------------------------------
    // Test 7: PUT /work-orders Business Logic
    // ----------------------------------------------------
    console.log(`\n${yellow}[Test Phase 5]: Work Order Updates & Business Rules${reset}`);

    // Test 7a: Update state to In Progress (Valid)
    const resUpdateProgress = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'In Progress',
        actual_hours: 1.5
      })
    });
    assert(resUpdateProgress.status === 200, 'PUT /work-orders/:id to "In Progress" with actual hours returns 200');
    const progressWO = await resUpdateProgress.json();
    assert(progressWO.status === 'In Progress', 'Status updated to In Progress');
    assert(parseFloat(progressWO.actual_hours) === 1.5, 'Actual hours updated to 1.5');

    // Test 7b: Update failure: negative actual hours
    const resUpdateHoursFail = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actual_hours: -5.0 })
    });
    assert(resUpdateHoursFail.status === 400, 'PUT /work-orders/:id fails with 400 on negative actual hours');

    // Test 7c: Update failure: Complete without completed_date
    const resUpdateCompFail = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Completed' }) // completed_date omitted
    });
    assert(resUpdateCompFail.status === 400, 'PUT /work-orders/:id fails with 400 when setting status Completed without completion date');

    // Test 7d: Update Success: Complete with completed_date
    const resUpdateCompSuccess = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'Completed',
        completed_date: new Date().toISOString()
      })
    });
    assert(resUpdateCompSuccess.status === 200, 'PUT /work-orders/:id returns 200 on Complete status when completed_date is supplied');
    const compWO = await resUpdateCompSuccess.json();
    assert(compWO.completed_date !== null, 'Completion date populated successfully');

    // Test 7e: Revert status and change to Cancelled
    const resUpdateCancel = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Cancelled' })
    });
    assert(resUpdateCancel.status === 200, 'PUT /work-orders/:id to Cancelled returns 200');

    // Test 7f: Update failure: Cancelled work orders cannot be edited
    const resUpdatePostCancelFail = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actual_hours: 5 })
    });
    assert(resUpdatePostCancelFail.status === 400, 'PUT /work-orders/:id returns 400 when trying to edit a Cancelled work order');
    const failJsonCancel = await resUpdatePostCancelFail.json();
    assert(failJsonCancel.error.includes('Cancelled'), 'Returns correct business error message: Cancelled work orders cannot be edited');


    // ----------------------------------------------------
    // Test 8: DELETE /work-orders/:id
    // ----------------------------------------------------
    console.log(`\n${yellow}[Test Phase 6]: Work Order Deletion${reset}`);
    const resDeleteWO = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`, {
      method: 'DELETE'
    });
    assert(resDeleteWO.status === 200, `DELETE /work-orders/${createdWO.id} returns 200`);

    const resGetDeleted = await fetch(`${BASE_URL}/work-orders/${createdWO.id}`);
    assert(resGetDeleted.status === 404, 'Verifying GET deleted work order returns 404 Not Found');


    // ----------------------------------------------------
    // Test 9: GET /reports/dashboard
    // ----------------------------------------------------
    console.log(`\n${yellow}[Test Phase 7]: Analytics Reports Endpoints${reset}`);
    const resGetReports = await fetch(`${BASE_URL}/reports/dashboard`);
    assert(resGetReports.status === 200, 'GET /reports/dashboard returns 200 OK');
    const reports = await resGetReports.json();
    assert(reports.byStatus !== undefined, 'Reports output contains status breakdown');
    assert(reports.byEngineer !== undefined, 'Reports output contains engineer grouping list');
    assert(reports.averageCompletionTimeHours !== undefined, 'Reports output contains average completion time');
    assert(reports.criticalOrders !== undefined, 'Reports output contains critical orders list');

    // ----------------------------------------------------
    // Summary
    // ----------------------------------------------------
    console.log(`\n${blue}================================================================${reset}`);
    console.log(`                     TEST RUN SUMMARY`);
    console.log(`  Total Executed Tests: ${totalTests}`);
    console.log(`  Passed: ${green}${passedTests}${reset} / ${totalTests}`);
    if (passedTests === totalTests) {
      console.log(`  Result: ${green}ALL TESTS PASSED SUCCESSFULLY!${reset}`);
    } else {
      console.error(`  Result: ${red}SOME TESTS FAILED! Check logs above.${reset}`);
      process.exit(1);
    }
    console.log(`${blue}================================================================${reset}\n`);
    process.exit(0);

  } catch (error) {
    console.error(`\n${red}Test execution crashed with an unhandled exception:${reset}`);
    console.error(error);
    process.exit(1);
  }
}

runTests();
