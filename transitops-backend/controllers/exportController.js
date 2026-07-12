// ══════════════════════════════════════════════════════════════
// TransitOps – Export Controller
// CSV export for vehicles, drivers, trips, fuel logs, expenses.
// ══════════════════════════════════════════════════════════════

const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const FuelLog = require('../models/FuelLog');
const Expense = require('../models/Expense');
const asyncHandler = require('../utils/asyncHandler');

const toCSV = (rows, headers) => {
  if (!rows.length) return headers.join(',') + '\n';
  const lines = [headers.join(',')];
  rows.forEach((row) => {
    const values = headers.map((h) => {
      const val = row[h];
      return typeof val === 'string' && val.includes(',') ? `"${val}"` : val ?? '';
    });
    lines.push(values.join(','));
  });
  return lines.join('\n');
};

exports.vehicles = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find({ company: req.user.company }).lean();
  const headers = ['name', 'registrationNumber', 'type', 'make', 'model', 'year', 'status', 'fuelType', 'currentOdometer'];
  const csv = toCSV(vehicles, headers);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=vehicles.csv');
  res.send(csv);
});

exports.drivers = asyncHandler(async (req, res) => {
  const drivers = await Driver.find({ company: req.user.company }).lean();
  const headers = ['firstName', 'lastName', 'email', 'phone', 'licenseNumber', 'licenseExpiry', 'status', 'safetyScore'];
  const csv = toCSV(drivers, headers);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=drivers.csv');
  res.send(csv);
});

exports.trips = asyncHandler(async (req, res) => {
  const trips = await Trip.find({ company: req.user.company }).populate('vehicle driver').lean();
  const formatted = trips.map((t) => ({
    tripNumber: t.tripNumber,
    source: t.source,
    destination: t.destination,
    vehicle: t.vehicle?.registrationNumber,
    driver: `${t.driver?.firstName} ${t.driver?.lastName}`,
    cargoWeight: t.cargoWeight,
    status: t.status,
    startDate: t.startDate,
    endDate: t.endDate,
    tripCost: t.tripCost,
    currency: t.currency,
  }));
  const headers = ['tripNumber', 'source', 'destination', 'vehicle', 'driver', 'cargoWeight', 'status', 'startDate', 'endDate', 'tripCost', 'currency'];
  const csv = toCSV(formatted, headers);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=trips.csv');
  res.send(csv);
});

exports.fuelLogs = asyncHandler(async (req, res) => {
  const logs = await FuelLog.find({ company: req.user.company }).populate('vehicle').lean();
  const formatted = logs.map((l) => ({
    vehicle: l.vehicle?.registrationNumber,
    fuelDate: l.fuelDate,
    fuelQuantity: l.fuelQuantity,
    fuelCost: l.fuelCost,
    pricePerGallon: l.pricePerGallon,
    fuelStation: l.fuelStation,
    fuelType: l.fuelType,
    odometerReading: l.odometerReading,
  }));
  const headers = ['vehicle', 'fuelDate', 'fuelQuantity', 'fuelCost', 'pricePerGallon', 'fuelStation', 'fuelType', 'odometerReading'];
  const csv = toCSV(formatted, headers);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=fuel_logs.csv');
  res.send(csv);
});

exports.expenses = asyncHandler(async (req, res) => {
  const expenses = await Expense.find({ company: req.user.company }).populate('vehicle').lean();
  const formatted = expenses.map((e) => ({
    vehicle: e.vehicle?.registrationNumber,
    expenseType: e.expenseType,
    amount: e.amount,
    expenseDate: e.expenseDate,
    description: e.description,
    currency: e.currency,
  }));
  const headers = ['vehicle', 'expenseType', 'amount', 'expenseDate', 'description', 'currency'];
  const csv = toCSV(formatted, headers);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
  res.send(csv);
});
