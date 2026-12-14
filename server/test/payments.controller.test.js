const assert = require('node:assert/strict');
const Module = require('node:module');
const test = require('node:test');

const Payment = {};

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
  mockModule('../src/models/Payment', Payment),
  mockModule('../src/models/Order', {})
];
const { verifyPayment } = require('../src/controllers/payments.controller');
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

async function verify({ paymentId = 'payment-id', rollNumber, userId } = {}) {
  const payment = {
    _id: paymentId,
    status: 'paid',
    order: { customer: { rollNumber: 'GUEST-42' } }
  };
  Payment.findById = (id) => ({
    populate: async (path) => {
      assert.equal(id, paymentId);
      assert.equal(path, 'order');
      return payment;
    }
  });

  const response = createResponse();
  const errors = [];
  await verifyPayment(
    { body: { paymentId, rollNumber }, user: userId ? { userId } : undefined },
    response,
    (error) => errors.push(error)
  );

  assert.deepEqual(errors, []);
  return { response, payment };
}

test('verifyPayment confirms a guest payment for the matching roll number', async () => {
  const { response, payment } = await verify({ rollNumber: 'GUEST-42' });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, 'Payment verified');
  assert.equal(response.body.data, payment);
});

test('verifyPayment confirms a payment owned by the authenticated student', async () => {
  const payment = {
    _id: 'payment-id',
    status: 'paid',
    order: { student: 'student-id' }
  };
  Payment.findById = () => ({ populate: async () => payment });
  const response = createResponse();

  await verifyPayment(
    {
      body: { paymentId: 'payment-id' },
      user: { userId: 'student-id' }
    },
    response,
    assert.fail
  );

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.data, payment);
});

test('verifyPayment rejects a roll number that does not own the payment', async () => {
  const { response } = await verify({ rollNumber: 'OTHER-99' });

  assert.equal(response.statusCode, 403);
  assert.equal(response.body.success, false);
});

test('verifyPayment validates the payment ID and payment existence', async (t) => {
  await t.test('rejects a missing payment ID', async () => {
    const response = createResponse();
    await verifyPayment({ body: {} }, response, assert.fail);

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, 'paymentId is required');
  });

  await t.test('returns not found for an unknown payment', async () => {
    Payment.findById = () => ({ populate: async () => null });
    const response = createResponse();
    await verifyPayment(
      { body: { paymentId: 'missing-id' } },
      response,
      assert.fail
    );

    assert.equal(response.statusCode, 404);
    assert.equal(response.body.message, 'Payment not found');
  });
});
