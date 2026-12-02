const { createDeliveries } = require('./seed');

// Everything is kept in memory and resets when the API restarts.
function createStore() {
  const deliveries = createDeliveries().sort(
    (a, b) =>
      a.scheduledDate.localeCompare(b.scheduledDate) || a.orderNumber.localeCompare(b.orderNumber),
  );
  const byId = new Map(deliveries.map((delivery) => [delivery.id, delivery]));
  const processedChanges = new Set();
  let dropNextUpdate = false;

  return {
    findById: (id) => byId.get(id),

    list({ page, limit, search, status }) {
      const term = search.toLowerCase();
      const matches = deliveries.filter(
        (delivery) =>
          (!status || delivery.status === status) &&
          (!term ||
            delivery.orderNumber.toLowerCase().includes(term) ||
            delivery.customer.toLowerCase().includes(term)),
      );
      const start = (page - 1) * limit;
      return { items: matches.slice(start, start + limit), page, limit, total: matches.length };
    },

    isProcessed: (changeId) => processedChanges.has(changeId),
    markProcessed: (changeId) => processedChanges.add(changeId),

    requestDrop() {
      dropNextUpdate = true;
    },

    // Returns true only once for each request to drop a response.
    takeDrop() {
      const drop = dropNextUpdate;
      dropNextUpdate = false;
      return drop;
    },
  };
}

module.exports = { createStore };
