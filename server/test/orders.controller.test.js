const assert = require('node:assert/strict');
const Module = require('node:module');
const test = require('node:test');

const Order = {};

function mockModule(modulePath, exports) {
  const resolvedPath = require.resolve(modulePath);
  const previousModule = require.cache[resolvedPath];
  const mockedModule = new Module(resolvedPath);
  mockedModule.filename = resolvedPath;
  mockedModule.loaded = true;
  mockedModule.exports = exports;
  require.cache[resolvedPath] = mockedModule;

  return () => {
    if (previousModule) {
      require.cache[resolvedPath] = previousModule;
    } else {
      delete require.cache[resolvedPath];
    }
  };
}

const restoreModules = [
  mockModule('../src/models/Order', Order),
  mockModule('../src/models/MenuItem', {}),
  mockModule('../src/models/User', {}),
  mockModule('../src/services/orderNumber.service', {})
];
const { updateOrderStatus } = require('../src/controllers/orders.controller');
restoreModules.forEach((restore) => restore());

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

async function updateStatus(order, status) {
  Order.findById = async () => order;
  const response = createResponse();
  const errors = [];

  await updateOrderStatus(
    { body: { status }, params: { id: 'order-id' } },
    response,
    (error) => errors.push(error)
  );

  assert.deepEqual(errors, []);
  return response;
}

const validTransitions = [
  ['placed', 'accepted'],
  ['placed', 'cancelled'],
  ['accepted', 'preparing'],
  ['accepted', 'cancelled'],
  ['preparing', 'ready'],
  ['preparing', 'cancelled'],
  ['ready', 'completed']
];

test('updateOrderStatus accepts every allowed transition', async (t) => {
  for (const [currentStatus, nextStatus] of validTransitions) {
    await t.test(`${currentStatus} -> ${nextStatus}`, async () => {
      let saveCount = 0;
      const order = {
        status: currentStatus,
        async save() {
          saveCount += 1;
        }
      };

      const response = await updateStatus(order, nextStatus);

      assert.equal(response.statusCode, 200);
      assert.equal(response.body.success, true);
      assert.equal(response.body.data, order);
      assert.equal(order.status, nextStatus);
      assert.equal(saveCount, 1);
    });
  }
});

test('updateOrderStatus rejects disallowed transitions without saving', async (t) => {
  const invalidTransitions = [
    ['placed', 'preparing'],
    ['accepted', 'placed'],
    ['preparing', 'accepted'],
    ['ready', 'cancelled'],
    ['completed', 'cancelled'],
    ['cancelled', 'accepted'],
    ['placed', 'unknown']
  ];

  for (const [currentStatus, nextStatus] of invalidTransitions) {
    await t.test(`${currentStatus} -> ${nextStatus}`, async () => {
      let saveCount = 0;
      const order = {
        status: currentStatus,
        async save() {
          saveCount += 1;
        }
      };

      const response = await updateStatus(order, nextStatus);

      assert.equal(response.statusCode, 400);
      assert.equal(response.body.success, false);
      assert.equal(order.status, currentStatus);
      assert.equal(saveCount, 0);
    });
  }
});

test('updateOrderStatus requires a status and an existing order', async (t) => {
  await t.test('rejects a missing status', async () => {
    const response = createResponse();
    await updateOrderStatus(
      { body: {}, params: { id: 'order-id' } },
      response,
      assert.fail
    );

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, 'Status is required');
  });

  await t.test('returns not found when the order does not exist', async () => {
    Order.findById = async () => null;
    const response = createResponse();
    await updateOrderStatus(
      { body: { status: 'accepted' }, params: { id: 'missing-id' } },
      response,
      assert.fail
    );

    assert.equal(response.statusCode, 404);
    assert.equal(response.body.errorCode, 'NOT_FOUND');
  });
});
