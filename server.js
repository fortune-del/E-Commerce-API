require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const User = require('./models/User');

const sampleProducts = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and exceptional sound quality.',
    price: 299.99, comparePrice: 399.99,
    category: 'Electronics', brand: 'SoundPro',
    sku: 'SP-WNC-001', stock: 150,
    images: [{ url: 'https://example.com/headphones.jpg', alt: 'Headphones' }],
    tags: ['audio', 'wireless', 'noise-cancelling'],
    rating: 4.5, isFeatured: true,
  },
  {
    name: 'Slim Fit Cotton T-Shirt',
    description: 'Comfortable 100% organic cotton t-shirt, available in multiple colors.',
    price: 29.99, comparePrice: 39.99,
    category: 'Clothing', brand: 'EcoWear',
    sku: 'EW-TSH-001', stock: 500,
    images: [{ url: 'https://example.com/tshirt.jpg', alt: 'T-Shirt' }],
    tags: ['cotton', 'casual', 'organic'],
    rating: 4.2,
  },
  {
    name: 'The Art of Clean Code',
    description: 'A practical guide to writing clean, maintainable, and efficient code for developers.',
    price: 39.99,
    category: 'Books', brand: 'TechPress',
    sku: 'TP-BK-001', stock: 200,
    images: [{ url: 'https://example.com/book.jpg', alt: 'Book' }],
    tags: ['programming', 'clean code', 'software engineering'],
    rating: 4.8,
  },
  {
    name: 'Ergonomic Office Chair',
    description: 'Fully adjustable ergonomic office chair with lumbar support and breathable mesh back.',
    price: 449.99, comparePrice: 599.99,
    category: 'Home', brand: 'ComfortSeating',
    sku: 'CS-CHR-001', stock: 75,
    images: [{ url: 'https://example.com/chair.jpg', alt: 'Chair' }],
    tags: ['office', 'ergonomic', 'chair'],
    rating: 4.6, isFeatured: true,
  },
  {
    name: 'Yoga Mat Pro',
    description: 'Non-slip, eco-friendly yoga mat with alignment lines and carrying strap.',
    price: 59.99,
    category: 'Sports', brand: 'ZenFit',
    sku: 'ZF-YM-001', stock: 300,
    images: [{ url: 'https://example.com/yogamat.jpg', alt: 'Yoga Mat' }],
    tags: ['yoga', 'fitness', 'eco-friendly'],
    rating: 4.4,
  },
];

const seed = async () => {
  await connectDB();

  if (process.argv[2] === '--destroy') {
    await Product.deleteMany();
    await User.deleteMany();
    console.log('🗑  All data destroyed');
  } else {
    // Admin user
    await User.create({
      name: 'Admin User',
      email: 'admin@ecommerce.com',
      password: 'admin123',
      role: 'admin',
    });

    await Product.insertMany(sampleProducts);
    console.log('✅ Data seeded successfully!');
    console.log('Admin: admin@ecommerce.com / admin123');
  }

  process.exit();
};

seed().catch((err) => { console.error(err); process.exit(1); });
