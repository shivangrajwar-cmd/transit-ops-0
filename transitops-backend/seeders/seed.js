// ══════════════════════════════════════════════════════════════
// TransitOps – Seed Script
// Populates the database with realistic demo data.
// Usage: node seeders/seed.js
// ══════════════════════════════════════════════════════════════

require('dotenv').config();
const mongoose = require('mongoose');
const config = require('../config/config');

// Models
const User = require('../models/User');
const Company = require('../models/Company');
const Branch = require('../models/Branch');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const Trip = require('../models/Trip');
const FuelLog = require('../models/FuelLog');
const Maintenance = require('../models/Maintenance');
const Expense = require('../models/Expense');
const Route = require('../models/Route');
const Notification = require('../models/Notification');

// ── Helpers ─────────────────────────────────────────────────
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max, dec = 2) => +(Math.random() * (max - min) + min).toFixed(dec);
const dateBetween = (start, end) => {
  const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return d;
};

const FIRST_NAMES = ['James', 'John', 'Robert', 'Michael', 'David', 'William', 'Richard', 'Joseph', 'Thomas', 'Daniel', 'Sarah', 'Jennifer', 'Linda', 'Mary', 'Patricia', 'Mark', 'Steven', 'Paul', 'Andrew', 'Kevin'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White'];
const VEHICLE_TYPES = ['truck', 'van', 'bus', 'trailer'];
const MAKES = ['Volvo', 'Freightliner', 'Kenworth', 'Peterbilt', 'Mack', 'International', 'Ford', 'Mercedes-Benz', 'Isuzu', 'Hino'];
const MODELS = ['FH16', 'Cascadia', 'W900', '579', 'Anthem', 'Lonestar', 'Transit', 'Sprinter', 'Canter', 'ProStar'];
const COLORS = ['White', 'Blue', 'Red', 'Black', 'Silver', 'Green', 'Yellow'];
const FUEL_TYPES = ['diesel', 'gasoline', 'electric', 'hybrid'];
const CITIES = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Francisco', 'Seattle', 'Denver', 'Atlanta', 'Miami', 'Boston'];
const FUEL_STATIONS = ['Shell Station', 'BP Express', 'Chevron', 'ExxonMobil', 'Valero', 'Circle K', 'Love\'s', 'Pilot Flying J', 'TravelCenters'];
const MAINTENANCE_TYPES = ['preventive', 'corrective', 'emergency'];
const EXPENSE_TYPES = ['fuel', 'maintenance', 'insurance', 'tolls', 'parking', 'tires', 'cleaning', 'registration'];

async function seed() {
  console.log('🔗 Connecting to MongoDB...');
  await mongoose.connect(config.MONGODB_URI);
  console.log('✅ Connected\n');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Company.deleteMany({}),
    Branch.deleteMany({}),
    Driver.deleteMany({}),
    Vehicle.deleteMany({}),
    Trip.deleteMany({}),
    FuelLog.deleteMany({}),
    Maintenance.deleteMany({}),
    Expense.deleteMany({}),
    Route.deleteMany({}),
    Notification.deleteMany({}),
  ]);
  console.log('✅ Cleared\n');

  // ── Company ─────────────────────────────────────────────
  console.log('🏢 Creating companies...');
  const companies = await Company.insertMany([
    { name: 'TransitOps Global', registrationNumber: 'TOG-001', email: 'admin@transitops.com', phone: '+1-555-0100', currency: 'USD', timezone: 'America/New_York' },
    { name: 'Swift Logistics', registrationNumber: 'SL-002', email: 'info@swiftlogistics.com', phone: '+1-555-0200', currency: 'USD', timezone: 'America/Chicago' },
  ]);
  const cid = companies[0]._id;

  // ── Users ───────────────────────────────────────────────
  console.log('👤 Creating users...');
  const users = await User.create([
    { name: 'Admin User', email: 'admin@transitops.com', password: 'Admin123!', role: 'admin', company: cid },
    { name: 'Fleet Manager', email: 'fleet@transitops.com', password: 'Fleet123!', role: 'fleet_manager', company: cid },
    { name: 'Safety Officer', email: 'safety@transitops.com', password: 'Safety123!', role: 'safety_officer', company: cid },
    { name: 'Financial Analyst', email: 'finance@transitops.com', password: 'Finance123!', role: 'financial_analyst', company: cid },
    { name: 'John Driver', email: 'driver@transitops.com', password: 'Driver123!', role: 'driver', company: cid },
  ]);

  // ── Branches ────────────────────────────────────────────
  console.log('🏗️  Creating branches...');
  const branches = await Branch.insertMany([
    { name: 'Main Depot', code: 'HQ', city: 'New York', company: cid, phone: '+1-555-1001' },
    { name: 'West Hub', code: 'WH', city: 'Los Angeles', company: cid, phone: '+1-555-1002' },
    { name: 'South Terminal', code: 'ST', city: 'Houston', company: cid, phone: '+1-555-1003' },
  ]);

  // ── Routes ──────────────────────────────────────────────
  console.log('🗺️  Creating routes...');
  const routeData = [
    { name: 'NYC → LA', source: { name: 'New York' }, destination: { name: 'Los Angeles' }, distance: 4488, estimatedDuration: 4320 },
    { name: 'NYC → Chicago', source: { name: 'New York' }, destination: { name: 'Chicago' }, distance: 1270, estimatedDuration: 1200 },
    { name: 'LA → Houston', source: { name: 'Los Angeles' }, destination: { name: 'Houston' }, distance: 2479, estimatedDuration: 2280 },
    { name: 'Chicago → Miami', source: { name: 'Chicago' }, destination: { name: 'Miami' }, distance: 2217, estimatedDuration: 2040 },
    { name: 'Houston → Denver', source: { name: 'Houston' }, destination: { name: 'Denver' }, distance: 1536, estimatedDuration: 1440 },
    { name: 'NYC → Boston', source: { name: 'New York' }, destination: { name: 'Boston' }, distance: 306, estimatedDuration: 300 },
    { name: 'LA → Seattle', source: { name: 'Los Angeles' }, destination: { name: 'Seattle' }, distance: 1750, estimatedDuration: 1620 },
    { name: 'Houston → Atlanta', source: { name: 'Houston' }, destination: { name: 'Atlanta' }, distance: 1120, estimatedDuration: 1020 },
  ];
  const routes = await Route.insertMany(routeData.map((r) => ({ ...r, company: cid })));

  // ── Drivers ─────────────────────────────────────────────
  console.log('🚛 Creating drivers...');
  const drivers = [];
  for (let i = 0; i < 20; i++) {
    drivers.push({
      firstName: pick(FIRST_NAMES),
      lastName: pick(LAST_NAMES),
      email: `driver${i + 1}@transitops.com`,
      phone: `+1-555-${String(rand(2000, 9999))}`,
      licenseNumber: `DL-${String(rand(100000, 999999))}`,
      licenseExpiry: dateBetween(new Date('2026-01-01'), new Date('2029-12-31')),
      status: pick(['active', 'active', 'active', 'inactive', 'on_leave']),
      safetyScore: rand(60, 100),
      experience: rand(1, 20),
      branch: pick(branches)._id,
      company: cid,
    });
  }
  const createdDrivers = await Driver.insertMany(drivers);

  // ── Vehicles ────────────────────────────────────────────
  console.log('🚗 Creating vehicles...');
  const vehicles = [];
  for (let i = 0; i < 25; i++) {
    vehicles.push({
      name: `${pick(MAKES)} ${pick(MODELS)} #${i + 1}`,
      registrationNumber: `REG-${String(rand(1000, 9999))}`,
      type: pick(VEHICLE_TYPES),
      make: pick(MAKES),
      model: pick(MODELS),
      year: rand(2015, 2025),
      color: pick(COLORS),
      fuelType: pick(FUEL_TYPES),
      fuelCapacity: rand(100, 300),
      currentOdometer: rand(5000, 200000),
      status: pick(['active', 'active', 'active', 'active', 'maintenance', 'inactive']),
      branch: pick(branches)._id,
      insuranceExpiry: dateBetween(new Date('2026-06-01'), new Date('2028-12-31')),
      registrationExpiry: dateBetween(new Date('2026-06-01'), new Date('2028-12-31')),
      company: cid,
    });
  }
  const createdVehicles = await Vehicle.insertMany(vehicles);

  // ── Trips ───────────────────────────────────────────────
  console.log('📦 Creating trips...');
  const trips = [];
  const statuses = ['draft', 'draft', 'dispatched', 'dispatched', 'completed', 'completed', 'completed', 'cancelled'];
  const now = new Date();
  for (let i = 0; i < 80; i++) {
    const status = pick(statuses);
    const route = pick(routes);
    const vehicle = pick(createdVehicles);
    const driver = pick(createdDrivers);
    const startDate = dateBetween(new Date(now.getTime() - 90 * 86400000), now);

    trips.push({
      source: route.source.name,
      destination: route.destination.name,
      vehicle: vehicle._id,
      driver: driver._id,
      route: route._id,
      cargoWeight: rand(1000, 25000),
      distance: route.distance + rand(-50, 50),
      status,
      startDate: status !== 'draft' ? startDate : undefined,
      endDate: status === 'completed' || status === 'cancelled' ? new Date(startDate.getTime() + rand(3600000, 86400000)) : undefined,
      fuelUsed: status === 'completed' ? randFloat(20, 200) : 0,
      tripCost: status === 'completed' ? rand(500, 5000) : 0,
      cancellationReason: status === 'cancelled' ? pick(['Weather delay', 'Vehicle breakdown', 'Driver unavailable', 'Customer cancelled']) : undefined,
      company: cid,
    });
  }
  const createdTrips = await Trip.insertMany(trips);

  // ── Fuel Logs ───────────────────────────────────────────
  console.log('⛽ Creating fuel logs...');
  const fuelLogs = [];
  for (let i = 0; i < 150; i++) {
    const vehicle = pick(createdVehicles);
    fuelLogs.push({
      vehicle: vehicle._id,
      trip: pick(createdTrips)._id,
      driver: pick(createdDrivers)._id,
      fuelDate: dateBetween(new Date(now.getTime() - 90 * 86400000), now),
      fuelQuantity: randFloat(20, 150),
      fuelCost: rand(60, 500),
      fuelStation: pick(FUEL_STATIONS),
      odometerReading: vehicle.currentOdometer - rand(0, 50000),
      fuelType: pick(FUEL_TYPES),
      company: cid,
    });
  }
  await FuelLog.insertMany(fuelLogs);

  // ── Maintenance ─────────────────────────────────────────
  console.log('🔧 Creating maintenance records...');
  const maintenanceRecords = [];
  for (let i = 0; i < 40; i++) {
    const status = pick(['pending', 'in_progress', 'completed', 'completed']);
    maintenanceRecords.push({
      vehicle: pick(createdVehicles)._id,
      maintenanceType: pick(MAINTENANCE_TYPES),
      description: pick([
        'Oil change and filter replacement',
        'Brake pad replacement',
        'Tire rotation and balancing',
        'Engine tune-up',
        'Transmission service',
        'AC system repair',
        'Electrical system diagnosis',
        'Scheduled 100k mile service',
        'Emergency tire blowout repair',
        'Battery replacement',
      ]),
      startDate: dateBetween(new Date(now.getTime() - 60 * 86400000), now),
      endDate: status === 'completed' ? dateBetween(new Date(now.getTime() - 30 * 86400000), now) : undefined,
      cost: status === 'completed' ? rand(100, 5000) : 0,
      status,
      priority: pick(['low', 'medium', 'high', 'critical']),
      technician: pick(['Mike\'s Auto', 'FleetCare Inc.', 'QuickFix Garage', 'In-house team']),
      company: cid,
    });
  }
  await Maintenance.insertMany(maintenanceRecords);

  // ── Expenses ────────────────────────────────────────────
  console.log('💰 Creating expenses...');
  const expenses = [];
  for (let i = 0; i < 100; i++) {
    expenses.push({
      vehicle: pick(createdVehicles)._id,
      expenseType: pick(EXPENSE_TYPES),
      amount: rand(20, 3000),
      expenseDate: dateBetween(new Date(now.getTime() - 90 * 86400000), now),
      description: pick(['Routine expense', 'Highway tolls', 'Parking fee', 'Annual insurance premium', 'Tire replacement', 'Registration renewal']),
      company: cid,
    });
  }
  await Expense.insertMany(expenses);

  // ── Notifications ───────────────────────────────────────
  console.log('🔔 Creating notifications...');
  const notifications = [];
  const notifTemplates = [
    { title: 'Trip Dispatched', message: 'Trip TRP-00042 has been dispatched', type: 'info', category: 'trip' },
    { title: 'Maintenance Due', message: 'Vehicle VOLVO FH16 #3 is due for maintenance', type: 'warning', category: 'maintenance' },
    { title: 'Fuel Alert', message: 'Vehicle FORD Transit #7 fuel below 20%', type: 'warning', category: 'fuel' },
    { title: 'License Expiring', message: 'Driver John Smith license expires in 15 days', type: 'error', category: 'driver' },
    { title: 'Trip Completed', message: 'Trip TRP-00038 completed successfully', type: 'success', category: 'trip' },
    { title: 'Expense Approved', message: 'Expense #1042 has been approved', type: 'success', category: 'expense' },
    { title: 'Vehicle Inspection', message: 'Annual inspection due for REG-7821', type: 'info', category: 'vehicle' },
    { title: 'Budget Alert', message: 'Monthly fuel budget 85% utilized', type: 'warning', category: 'fuel' },
  ];
  for (const user of users) {
    for (let i = 0; i < 5; i++) {
      const tpl = pick(notifTemplates);
      notifications.push({
        user: user._id,
        title: tpl.title,
        message: tpl.message,
        type: tpl.type,
        category: tpl.category,
        isRead: Math.random() > 0.5,
        company: cid,
      });
    }
  }
  await Notification.insertMany(notifications);

  console.log('\n🎉 Seed complete!');
  console.log(`   Companies:   ${companies.length}`);
  console.log(`   Users:       ${users.length}`);
  console.log(`   Branches:    ${branches.length}`);
  console.log(`   Drivers:     ${createdDrivers.length}`);
  console.log(`   Vehicles:    ${createdVehicles.length}`);
  console.log(`   Routes:      ${routes.length}`);
  console.log(`   Trips:       ${createdTrips.length}`);
  console.log(`   Fuel Logs:   ${fuelLogs.length}`);
  console.log(`   Maintenance: ${maintenanceRecords.length}`);
  console.log(`   Expenses:    ${expenses.length}`);
  console.log(`   Notifications: ${notifications.length}`);
  console.log('\n📧 Login: admin@transitops.com / Admin123!');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
