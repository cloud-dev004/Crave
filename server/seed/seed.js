require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../src/models/User');
const MenuItem = require('../src/models/MenuItem');
const Order = require('../src/models/Order');
const Payment = require('../src/models/Payment');

const connectDB = require('../src/config/db');

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await User.deleteMany({});
    await MenuItem.deleteMany({});
    await Order.deleteMany({});
    await Payment.deleteMany({});

    console.log('Inserting seed data...');

    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('admin123', salt);
    const studentPasswordHash = await bcrypt.hash('student123', salt);

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      rollNumber: 'ADMIN',
      email: 'admin@crave.com',
      passwordHash: adminPasswordHash,
      role: 'admin',
    });

    // Create Demo Student
    const student = await User.create({
      name: 'Demo Student',
      rollNumber: 'B20CS001',
      email: 'student@crave.com',
      passwordHash: studentPasswordHash,
      role: 'student',
    });

    // Create Menu Items
    const menuItems = [
      {
        name: 'Masala Dosa',
        description: 'Crispy rice crepe with potato filling',
        price: 50,
        category: 'breakfast',
        isVeg: true,
        isAvailable: true,
      },
      {
        name: 'Idli Sambar',
        description: 'Steamed rice cakes with lentil soup',
        price: 40,
        category: 'breakfast',
        isVeg: true,
        isAvailable: true,
      },
      {
        name: 'Veg Meals',
        description: 'South Indian thali',
        price: 80,
        category: 'lunch',
        isVeg: true,
        isAvailable: true,
      },
      {
        name: 'Chicken Rice',
        description: 'Fried rice with chicken pieces',
        price: 120,
        category: 'lunch',
        isVeg: false,
        isAvailable: true,
      },
      {
        name: 'Chicken Noodles',
        description: 'Hakka noodles with chicken',
        price: 110,
        category: 'lunch',
        isVeg: false,
        isAvailable: false, // Out of stock demo
      },
      {
        name: 'Sandwich',
        description: 'Grilled vegetable sandwich',
        price: 60,
        category: 'snacks',
        isVeg: true,
        isAvailable: true,
      },
      {
        name: 'Lime Juice',
        description: 'Fresh sweet lime juice',
        price: 25,
        category: 'beverages',
        isVeg: true,
        isAvailable: true,
      },
      {
        name: 'Tea',
        description: 'Hot cutting chai',
        price: 15,
        category: 'beverages',
        isVeg: true,
        isAvailable: true,
      }
    ];

    await MenuItem.insertMany(menuItems);

    console.log('Seed data inserted successfully!');
    console.log('-----------------------------------');
    console.log('DEMO ACCOUNTS:');
    console.log('Admin -> RollNumber: ADMIN | Password: admin123');
    console.log('Student -> RollNumber: B20CS001 | Password: student123');
    console.log('-----------------------------------');

    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
