const Order = require('../models/Order');

/**
 * Generates a readable, short order number (e.g., C-1234)
 * Handles collisions by retrying with a new random number.
 */
const generateOrderNumber = async () => {
  let isUnique = false;
  let orderNumber = '';

  while (!isUnique) {
    // Generate a random 4-digit number
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    orderNumber = `C-${randomDigits}`;

    // Check if it exists in the database
    const existingOrder = await Order.findOne({ orderNumber });
    if (!existingOrder) {
      isUnique = true;
    }
  }

  return orderNumber;
};

module.exports = { generateOrderNumber };
