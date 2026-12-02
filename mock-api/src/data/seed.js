// All names and addresses are made up.

// The first ten records match the sample rows in the design.
const FIRST_TEN = [
  ['Kurinji Demo Stores', 'Plot 12, Demo Street, Adyar', '600020', 24, '2026-11-29', 'In transit'],
  ['Marutham Sample Hardware', '48 Sample Road, T. Nagar', '600017', 8, '2026-11-29', 'In transit'],
  ['Neithal Demo Cafe', '7 Demo Avenue, Velachery', '600042', 15, '2026-11-29', 'Delivered'],
  ['Mullai Sample Supplies', '90 Sample Main Road, Anna Nagar', '600040', 40, '2026-11-30', 'Pending'],
  ['Sengathir Demo Traders', '3 Demo Cross Street, Tambaram', '600045', 12, '2026-11-30', 'Pending'],
  ['Thendral Sample Foods', '25 Sample Nagar, Guindy', '600032', 6, '2026-11-30', 'In transit'],
  ['Pothigai Demo Builders', '61 Demo High Road, Porur', '600116', 30, '2026-11-30', 'Delivered'],
  ['Vaigai Sample Mart', '14 Sample Lane, Mylapore', '600004', 18, '2026-12-01', 'Pending'],
  ['Ponni Demo Medicals', '5 Demo Salai, Ambattur', '600053', 9, '2026-12-01', 'In transit'],
  ['Kaveri Sample School', '33 Sample Street, Perambur', '600011', 22, '2026-12-01', 'Delivered'],
];

const PREFIXES = ['Anicham', 'Iluppai', 'Magizham', 'Sembaruthi', 'Thamarai', 'Vagai', 'Vilvam', 'Poovarasu', 'Shenbagam', 'Karuvelam'];
const TYPES = ['Stores', 'Hardware', 'Cafe', 'Supplies', 'Traders', 'Foods', 'Builders', 'Mart', 'Medicals', 'Electricals'];
const STREETS = ['Demo Street', 'Sample Road', 'Demo Avenue', 'Sample Main Road', 'Demo Cross Street', 'Sample Lane'];
const AREAS = [
  ['Adyar', '600020'],
  ['T. Nagar', '600017'],
  ['Velachery', '600042'],
  ['Anna Nagar', '600040'],
  ['Tambaram', '600045'],
  ['Guindy', '600032'],
  ['Porur', '600116'],
  ['Mylapore', '600004'],
  ['Ambattur', '600053'],
  ['Perambur', '600011'],
];
const STATUSES = ['Pending', 'In transit', 'Delivered'];
const TOTAL = 500;

function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

function record(index, [customer, address, pinCode, quantity, scheduledDate, status]) {
  return {
    id: String(1001 + index),
    orderNumber: `DO-${1001 + index}`,
    customer,
    address,
    pinCode,
    quantity,
    status,
    scheduledDate,
    remarks: null,
    location: null,
    photoUrl: null,
  };
}

// The same data is produced on every start, so results are easy to compare.
function createDeliveries() {
  const deliveries = FIRST_TEN.map((row, index) => record(index, row));

  for (let index = FIRST_TEN.length; index < TOTAL; index += 1) {
    const n = index - FIRST_TEN.length;
    const prefix = PREFIXES[n % PREFIXES.length];
    const type = TYPES[Math.floor(n / PREFIXES.length) % TYPES.length];
    const [area, pinCode] = AREAS[(n * 3) % AREAS.length];

    deliveries.push(
      record(index, [
        `${prefix} Sample ${type}`,
        `${(n % 97) + 1} ${STREETS[n % STREETS.length]}, ${area}`,
        pinCode,
        ((n * 7) % 48) + 1,
        addDays('2026-12-01', Math.floor(n / 20)),
        STATUSES[(n * 5 + Math.floor(n / 7)) % STATUSES.length],
      ]),
    );
  }

  return deliveries;
}

module.exports = { createDeliveries, STATUSES };
