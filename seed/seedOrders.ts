import dotenv from 'dotenv';
import dns from 'dns';
import mongoose from 'mongoose';
import { OrderModel, ProductModel } from '../server/models.ts';

dotenv.config();

const uri = process.env.MONGODB_URI?.trim();
if (!uri) {
  console.error('MONGODB_URI is not set.');
  process.exit(1);
}
if (uri.startsWith('mongodb+srv://')) {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch {
    // ignore
  }
}

async function seedOrders() {
  await mongoose.connect(uri!);
  const prods = await ProductModel.find().limit(4).lean();
  if (prods.length === 0) {
    console.error('No products found. Run npm run seed first.');
    process.exit(1);
  }
  const pick = (i: number) => prods[i % prods.length];

  const samples = [
    {
      orderId: 'TF-90101',
      customerName: 'সাদিয়া আফরিন',
      phone: '01711-223344',
      district: 'ঢাকা',
      address: 'বাসা ১২, রোড ৪, ধানমন্ডি, ঢাকা',
      zoneId: 'outside',
      zoneLabel: 'সারা বাংলাদেশ (কুরিয়ার)',
      subtotal: pick(0).price,
      deliveryCharge: 120,
      total: pick(0).price + 120,
      note: 'দ্রুত ডেলিভারি দিবেন প্লিজ',
      paymentMethod: 'bkash',
      paymentSenderPhone: '01711223344',
      paymentTrxId: 'BL84K2P9Q1',
      paymentScreenshotUrl: '/assets/enhanced/customer_review_1.jpg',
      paymentStatus: 'pending',
      status: 'pending',
      items: [
        {
          productId: String(pick(0)._id),
          code: pick(0).code,
          nameBn: pick(0).nameBn,
          size: 'L (রেডি)',
          color: 'গোলাপি',
          price: pick(0).price,
          quantity: 1,
          image: pick(0).image,
        },
      ],
    },
    {
      orderId: 'TF-90102',
      customerName: 'মোঃ তানভীর হাসান',
      phone: '01819-556677',
      district: 'গাইবান্ধা',
      address: 'স্টেশন রোড, গাইবান্ধা সদর',
      zoneId: 'gaibandha',
      zoneLabel: 'গাইবান্ধা জেলার ভেতরে',
      subtotal: pick(1).price * 2,
      deliveryCharge: 0,
      total: pick(1).price * 2,
      note: 'সন্ধ্যার পর কল করবেন',
      paymentMethod: 'nagad',
      paymentSenderPhone: '01819556677',
      paymentTrxId: 'NG92M7X4A2',
      paymentScreenshotUrl: '',
      paymentStatus: 'approved',
      status: 'confirmed',
      items: [
        {
          productId: String(pick(1)._id),
          code: pick(1).code,
          nameBn: pick(1).nameBn,
          size: 'XL (রেডি)',
          color: 'টিল',
          price: pick(1).price,
          quantity: 2,
          image: pick(1).image,
        },
      ],
    },
    {
      orderId: 'TF-90103',
      customerName: 'নুসরাত জাহান',
      phone: '01912-889900',
      district: 'রংপুর',
      address: 'ধাপ, মেডিকেল মোড়, রংপুর',
      zoneId: 'rangpur',
      zoneLabel: 'রংপুর বিভাগ',
      subtotal: pick(2).price,
      deliveryCharge: 90,
      total: pick(2).price + 90,
      note: '',
      paymentMethod: 'cod',
      paymentSenderPhone: '',
      paymentTrxId: '',
      paymentScreenshotUrl: '',
      paymentStatus: 'pending',
      status: 'shipped',
      items: [
        {
          productId: String(pick(2)._id),
          code: pick(2).code,
          nameBn: pick(2).nameBn,
          size: 'ফ্রি সাইজ',
          color: 'নীল',
          price: pick(2).price,
          quantity: 1,
          image: pick(2).image,
        },
      ],
    },
    {
      orderId: 'TF-90104',
      customerName: 'ফারজানা আক্তার',
      phone: '01675-443322',
      district: 'বগুড়া',
      address: 'সাতমাথা, বগুড়া সদর',
      zoneId: 'outside',
      zoneLabel: 'সারা বাংলাদেশ (কুরিয়ার)',
      subtotal: pick(3).price,
      deliveryCharge: 120,
      total: pick(3).price + 120,
      note: 'TrxID ভুল হলে জানাবেন',
      paymentMethod: 'rocket',
      paymentSenderPhone: '01675443322',
      paymentTrxId: 'RK55Z1B8C9',
      paymentScreenshotUrl: '',
      paymentStatus: 'rejected',
      status: 'cancelled',
      items: [
        {
          productId: String(pick(3)._id),
          code: pick(3).code,
          nameBn: pick(3).nameBn,
          size: 'M (রেডি)',
          color: 'মেরুন',
          price: pick(3).price,
          quantity: 1,
          image: pick(3).image,
        },
      ],
    },
    {
      orderId: 'TF-90105',
      customerName: 'রাফিয়া সুলতানা',
      phone: '01755-667788',
      district: 'রাজশাহী',
      address: 'সাহেব বাজার, রাজশাহী',
      zoneId: 'outside',
      zoneLabel: 'সারা বাংলাদেশ (কুরিয়ার)',
      subtotal: pick(0).price * 2,
      deliveryCharge: 0,
      total: pick(0).price * 2,
      note: 'গিফট প্যাক করে দিবেন',
      paymentMethod: 'bkash',
      paymentSenderPhone: '01755667788',
      paymentTrxId: 'BL77Q9W3E4',
      paymentScreenshotUrl: '/assets/enhanced/customer_review_1.jpg',
      paymentStatus: 'approved',
      status: 'delivered',
      items: [
        {
          productId: String(pick(0)._id),
          code: pick(0).code,
          nameBn: pick(0).nameBn,
          size: 'M (রেডি)',
          color: 'আকাশি',
          price: pick(0).price,
          quantity: 2,
          image: pick(0).image,
        },
      ],
    },
  ];

  for (const s of samples) {
    await OrderModel.findOneAndUpdate({ orderId: s.orderId }, { $set: s }, { upsert: true });
  }

  console.log('Seeded demo orders. Total orders in DB:', await OrderModel.countDocuments());
  await mongoose.disconnect();
}

seedOrders().catch((err) => {
  console.error('Failed to seed orders:', err);
  process.exit(1);
});
