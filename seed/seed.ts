import dotenv from 'dotenv';
import dns from 'dns';
import mongoose from 'mongoose';
import {
  CategoryModel,
  CompanyInfoModel,
  ProductModel,
  TestimonialModel,
  UserModel,
  VideoReelModel,
} from '../server/models.ts';
import { hashPassword } from '../server/auth.ts';
import {
  SEED_CATEGORIES,
  SEED_COMPANY_INFO,
  SEED_PRODUCTS,
  SEED_TESTIMONIALS,
  SEED_VIDEO_REELS,
} from './seedData.ts';

dotenv.config();

export async function seedDatabaseIfEmpty(force = false): Promise<{
  companySeeded: boolean;
  categoriesCount: number;
  productsCount: number;
  testimonialsCount: number;
  videoReelsCount: number;
  adminCreated: boolean;
}> {
  let companySeeded = false;
  const existingCompany = await CompanyInfoModel.findOne({ key: 'main' });
  if (!existingCompany || force) {
    await CompanyInfoModel.findOneAndUpdate(
      { key: 'main' },
      { $set: SEED_COMPANY_INFO },
      { upsert: true, new: true }
    );
    companySeeded = true;
  }

  let categoriesCount = await CategoryModel.countDocuments();
  if (categoriesCount === 0 || force) {
    for (const cat of SEED_CATEGORIES) {
      await CategoryModel.findOneAndUpdate(
        { key: cat.key },
        { $set: cat },
        { upsert: true }
      );
    }
    categoriesCount = await CategoryModel.countDocuments();
  }

  let productsCount = await ProductModel.countDocuments();
  if (productsCount === 0 || force) {
    for (const prod of SEED_PRODUCTS) {
      await ProductModel.findOneAndUpdate(
        { code: prod.code },
        { $set: prod },
        { upsert: true }
      );
    }
    productsCount = await ProductModel.countDocuments();
  }

  let testimonialsCount = await TestimonialModel.countDocuments();
  if (testimonialsCount === 0) {
    await TestimonialModel.insertMany(SEED_TESTIMONIALS);
    testimonialsCount = await TestimonialModel.countDocuments();
  }

  let videoReelsCount = await VideoReelModel.countDocuments();
  if (videoReelsCount === 0) {
    await VideoReelModel.insertMany(SEED_VIDEO_REELS);
    videoReelsCount = await VideoReelModel.countDocuments();
  }

  // Only create default env-configured admin user if ADMIN_PASSWORD is supplied via environment
  let adminCreated = false;
  const envUser = process.env.ADMIN_USERNAME?.trim().toLowerCase() || 'admin';
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    const existingAdmin = await UserModel.findOne({ username: envUser });
    if (!existingAdmin) {
      const { salt, hash } = hashPassword(envPass);
      await UserModel.create({
        username: envUser,
        fullName: 'Store Administrator',
        email: SEED_COMPANY_INFO.email,
        role: 'admin',
        passwordHash: hash,
        passwordSalt: salt,
        active: true,
      });
      adminCreated = true;
    }
  }

  return {
    companySeeded,
    categoriesCount,
    productsCount,
    testimonialsCount,
    videoReelsCount,
    adminCreated,
  };
}

// Run as standalone script: npm run seed
const isDirectExecution = process.argv[1]?.replace(/\\/g, '/').includes('seed/seed.ts');
if (isDirectExecution) {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error('MONGODB_URI is not set in environment / Secrets.');
    process.exit(1);
  }
  if (uri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // ignore if DNS override is unsupported
    }
  }
  mongoose
    .connect(uri)
    .then(async () => {
      console.log('Connected to MongoDB. Seeding Tawhid Fashion House data...');
      const result = await seedDatabaseIfEmpty(true);
      console.log('Seed complete:', result);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
