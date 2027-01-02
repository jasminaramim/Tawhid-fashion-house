import dotenv from 'dotenv';
import dns from 'dns';
import express, { type Request, type Response } from 'express';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  CategoryModel,
  CompanyInfoModel,
  CustomerModel,
  OrderModel,
  ProductModel,
  ResellerModel,
  TestimonialModel,
  UserModel,
  VideoReelModel,
} from './server/models.ts';
import {
  createCustomerToken,
  createToken,
  hashPassword,
  requireAdmin,
  requireAuth,
  requireCustomer,
  sanitizeUrl,
  timingSafeStringEqual,
  verifyPassword,
  type AuthenticatedRequest,
  type CustomerAuthenticatedRequest,
} from './server/auth.ts';
import { seedDatabaseIfEmpty } from './seed/seed.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const SERVER_LOG_FILE = path.join(__dirname, 'server.log');

function writeServerLog(level: 'INFO' | 'WARN' | 'ERROR', message: string, err?: unknown) {
  const ts = new Date().toISOString();
  const detail =
    err instanceof Error ? `\n${err.stack || err.message}` : err ? `\n${String(err)}` : '';
  const line = `[${ts}] [${level}] ${message}${detail}\n`;
  if (level === 'ERROR') console.error(line.trim());
  else if (level === 'WARN') console.warn(line.trim());
  else console.log(line.trim());
  if (!process.env.VERCEL) {
    try {
      fs.appendFileSync(SERVER_LOG_FILE, line, 'utf8');
    } catch {
      // ignore log file write errors
    }
  }
}

if (!process.env.VERCEL) {
  process.on('uncaughtException', (err) => {
    writeServerLog('ERROR', 'Uncaught exception', err);
  });
  process.on('unhandledRejection', (reason) => {
    writeServerLog('ERROR', 'Unhandled promise rejection', reason);
  });
}

let dbStatus: 'connecting' | 'connected' | 'missing_uri' | 'error' = 'connecting';
let dbErrorMessage = '';
let connectPromise: Promise<void> | null = null;
let seededOnce = false;

export async function connectMongoDB() {
  if (mongoose.connection.readyState === 1) {
    dbStatus = 'connected';
    dbErrorMessage = '';
    return;
  }
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    dbStatus = 'missing_uri';
    dbErrorMessage = 'MONGODB_URI is not configured in Environment Variables.';
    console.warn('[DB]', dbErrorMessage);
    return;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    try {
      if (!process.env.VERCEL && uri.startsWith('mongodb+srv://')) {
        try {
          dns.setServers(['8.8.8.8', '1.1.1.1']);
        } catch {
          // ignore if DNS override is unsupported
        }
      }
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
      });
      dbStatus = 'connected';
      dbErrorMessage = '';
      writeServerLog('INFO', 'Connected to MongoDB successfully.');
      if (!seededOnce) {
        seededOnce = true;
        const seedResult = await seedDatabaseIfEmpty(false);
        writeServerLog('INFO', `Initial seed check: ${JSON.stringify(seedResult)}`);
      }
    } catch (err) {
      dbStatus = 'error';
      dbErrorMessage = err instanceof Error ? err.message : 'Unable to connect to MongoDB.';
      writeServerLog('ERROR', `MongoDB connection error: ${dbErrorMessage}`, err);
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v.trim() : fallback;
}

function asNumber(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function asBoolean(v: unknown, fallback = false): boolean {
  if (typeof v === 'boolean') return v;
  return fallback;
}

function asStringArray(v: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(v)) {
    return v
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
  }
  if (typeof v === 'string') {
    return v
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return fallback;
}

function requireDb(_req: Request, res: Response): boolean {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      error: 'Database is not connected.',
      dbStatus,
      message: dbErrorMessage || 'Please configure MONGODB_URI in Settings -> Secrets.',
    });
    return false;
  }
  return true;
}

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '35mb' }));

  const uploadsDir = process.env.VERCEL
    ? path.join('/tmp', 'tawhid-uploads')
    : path.join(__dirname, 'public', 'uploads');
  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
  } catch (err) {
    console.warn('[Uploads] Could not create uploads dir:', err);
  }
  app.use('/uploads', express.static(uploadsDir));

  // Ensure MongoDB connection on every API call (critical for Vercel serverless cold starts)
  app.use('/api', async (_req, _res, next) => {
    await connectMongoDB();
    next();
  });

  // Health & DB status
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      dbStatus: mongoose.connection.readyState === 1 ? 'connected' : dbStatus,
      dbError: mongoose.connection.readyState === 1 ? '' : dbErrorMessage,
    });
  });

  // ───────── PUBLIC STOREFRONT (100% Dynamic from MongoDB) ─────────
  app.get('/api/storefront', async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const [company, categories, products, testimonials, videoReels] = await Promise.all([
        CompanyInfoModel.findOne({ key: 'main' }).lean(),
        CategoryModel.find().sort({ createdAt: -1 }).lean(),
        ProductModel.find().sort({ createdAt: -1 }).lean(),
        TestimonialModel.find().sort({ createdAt: -1 }).lean(),
        VideoReelModel.find().sort({ createdAt: -1 }).lean(),
      ]);

      res.json({
        company: company || null,
        categories: categories.map((c) => ({ ...c, id: String(c._id) })),
        products: products.map((p) => ({ ...p, id: String(p._id) })),
        testimonials: testimonials.map((t) => ({ ...t, id: String(t._id) })),
        videoReels: videoReels.map((v) => ({ ...v, id: String(v._id) })),
      });
    } catch (err) {
      console.error('Error loading storefront:', err);
      res.status(500).json({ error: 'Failed to load storefront data.' });
    }
  });

  // ───────── CUSTOMER AUTH (Register / Login / Profile) ─────────
  app.post('/api/uploads/customer-photo', async (req, res) => {
    try {
      const filename = asString(req.body?.filename, 'avatar');
      const mimeType = asString(req.body?.mimeType).toLowerCase();
      const dataBase64 = asString(req.body?.dataBase64);
      const mimeToExt: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
      };
      const ext = mimeToExt[mimeType];
      if (!ext || !dataBase64) {
        res.status(400).json({ error: 'সঠিক ছবি (JPG, PNG, WEBP) নির্বাচন করুন।' });
        return;
      }
      const rawBase64 = dataBase64.includes(',') ? dataBase64.split(',').pop() || '' : dataBase64;
      const buffer = Buffer.from(rawBase64, 'base64');
      if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'ছবির সাইজ ৫ MB এর কম হতে হবে।' });
        return;
      }
      const safeBase =
        filename.replace(/\.[^/.]+$/, '').toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 24) ||
        'avatar';
      if (process.env.VERCEL) {
        res.status(201).json({ url: `data:${mimeType};base64,${rawBase64}` });
        return;
      }
      const savedName = `cust-${Date.now()}-${safeBase}.${ext}`;
      fs.writeFileSync(path.join(uploadsDir, savedName), buffer);
      res.status(201).json({ url: `/uploads/${savedName}` });
    } catch (err) {
      console.error('Customer photo upload error:', err);
      res.status(500).json({ error: 'ছবি আপলোড করা যায়নি।' });
    }
  });

  app.post('/api/customers/register', async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const fullName = asString(req.body?.fullName);
      const phone = asString(req.body?.phone).replace(/[^\d+]/g, '');
      const email = asString(req.body?.email).toLowerCase();
      const address = asString(req.body?.address);
      const photoUrl = sanitizeUrl(asString(req.body?.photoUrl));
      const password = asString(req.body?.password);

      if (!fullName || !phone || !address || password.length < 6) {
        res.status(400).json({
          error: 'নাম, ফোন নম্বর, ঠিকানা এবং পাসওয়ার্ড (সর্বনিম্ন ৬ অক্ষর) আবশ্যক।',
        });
        return;
      }

      const existing = await CustomerModel.findOne({ phone }).lean();
      if (existing) {
        res.status(409).json({
          error: 'এই ফোন নম্বর দিয়ে আগেই একটি অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন।',
        });
        return;
      }

      const { salt, hash } = hashPassword(password);
      const created = await CustomerModel.create({
        fullName,
        phone,
        email,
        address,
        photoUrl,
        passwordHash: hash,
        passwordSalt: salt,
      });

      const token = createCustomerToken({
        customerId: String(created._id),
        phone: created.phone,
        fullName: created.fullName,
      });

      res.status(201).json({
        token,
        customer: {
          id: String(created._id),
          fullName: created.fullName,
          phone: created.phone,
          email: created.email,
          address: created.address,
          photoUrl: created.photoUrl,
        },
      });
    } catch (err) {
      console.error('Customer register error:', err);
      res.status(500).json({ error: 'অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।' });
    }
  });

  app.post('/api/customers/login', async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const identifier = asString(req.body?.identifier);
      const password = asString(req.body?.password);
      if (!identifier || !password) {
        res.status(400).json({ error: 'ফোন নম্বর / ইমেইল এবং পাসওয়ার্ড দিন।' });
        return;
      }
      const cleanPhone = identifier.replace(/[^\d+]/g, '');
      const cleanEmail = identifier.toLowerCase();
      const customer = await CustomerModel.findOne({
        $or: [{ phone: cleanPhone || identifier }, { email: cleanEmail }],
      }).lean();

      if (!customer || !verifyPassword(password, customer.passwordSalt, customer.passwordHash)) {
        res.status(401).json({ error: 'ভুল ফোন নম্বর/ইমেইল অথবা পাসওয়ার্ড।' });
        return;
      }

      const token = createCustomerToken({
        customerId: String(customer._id),
        phone: customer.phone,
        fullName: customer.fullName,
      });

      res.json({
        token,
        customer: {
          id: String(customer._id),
          fullName: customer.fullName,
          phone: customer.phone,
          email: customer.email,
          address: customer.address,
          photoUrl: customer.photoUrl,
        },
      });
    } catch (err) {
      console.error('Customer login error:', err);
      res.status(500).json({ error: 'লগইন করা যায়নি। আবার চেষ্টা করুন।' });
    }
  });

  app.get('/api/customers/me', requireCustomer, async (req: CustomerAuthenticatedRequest, res) => {
    if (!requireDb(req, res)) return;
    const customer = await CustomerModel.findById(req.customer!.customerId)
      .select('-passwordHash -passwordSalt')
      .lean();
    if (!customer) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    res.json({
      customer: {
        id: String(customer._id),
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        photoUrl: customer.photoUrl,
      },
    });
  });

  // Update logged-in customer profile
  app.put('/api/customers/me', requireCustomer, async (req: CustomerAuthenticatedRequest, res) => {
    if (!requireDb(req, res)) return;
    try {
      const fullName = asString(req.body?.fullName);
      const phone = asString(req.body?.phone).replace(/[^\d+]/g, '');
      const email = asString(req.body?.email).toLowerCase();
      const address = asString(req.body?.address);
      const photoUrl = sanitizeUrl(asString(req.body?.photoUrl));

      if (!fullName || !phone || !address) {
        res.status(400).json({ error: 'নাম, ফোন নম্বর এবং ঠিকানা আবশ্যক।' });
        return;
      }

      const duplicate = await CustomerModel.findOne({
        phone,
        _id: { $ne: req.customer!.customerId },
      }).lean();
      if (duplicate) {
        res.status(409).json({ error: 'এই ফোন নম্বরটি অন্য একটি অ্যাকাউন্টে ব্যবহৃত হচ্ছে।' });
        return;
      }

      const updated = await CustomerModel.findByIdAndUpdate(
        req.customer!.customerId,
        { $set: { fullName, phone, email, address, photoUrl } },
        { new: true }
      )
        .select('-passwordHash -passwordSalt')
        .lean();

      if (!updated) {
        res.status(404).json({ error: 'Customer not found.' });
        return;
      }

      res.json({
        customer: {
          id: String(updated._id),
          fullName: updated.fullName,
          phone: updated.phone,
          email: updated.email,
          address: updated.address,
          photoUrl: updated.photoUrl,
        },
      });
    } catch (err) {
      console.error('Customer profile update error:', err);
      res.status(500).json({ error: 'প্রোফাইল আপডেট করা যায়নি।' });
    }
  });

  // Get logged-in customer's own orders
  app.get('/api/customers/orders', requireCustomer, async (req: CustomerAuthenticatedRequest, res) => {
    if (!requireDb(req, res)) return;
    try {
      const docs = await OrderModel.find({
        $or: [
          { customerId: req.customer!.customerId },
          { phone: req.customer!.phone },
        ],
      })
        .sort({ createdAt: -1 })
        .lean();
      res.json(docs.map((o) => ({ ...o, id: String(o._id) })));
    } catch (err) {
      console.error('Customer orders fetch error:', err);
      res.status(500).json({ error: 'অর্ডার তালিকা লোড করা যায়নি।' });
    }
  });

  // Cancel customer's order (allowed ONLY within 3 hours of placing!)
  app.post('/api/customers/orders/:id/cancel', requireCustomer, async (req: CustomerAuthenticatedRequest, res) => {
    if (!requireDb(req, res)) return;
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({ error: 'Invalid order ID.' });
        return;
      }
      const order = await OrderModel.findById(id).lean();
      if (!order) {
        res.status(404).json({ error: 'অর্ডারটি পাওয়া যায়নি।' });
        return;
      }
      const isOwner =
        order.customerId === req.customer!.customerId || order.phone === req.customer!.phone;
      if (!isOwner) {
        res.status(403).json({ error: 'এই অর্ডার বাতিল করার অনুমতি নেই।' });
        return;
      }
      if (order.status === 'cancelled') {
        res.status(400).json({ error: 'এই অর্ডারটি আগেই বাতিল করা হয়েছে।' });
        return;
      }
      if (order.status === 'delivered' || order.status === 'shipped') {
        res.status(400).json({
          error: 'দুঃখিত, অর্ডারটি ইতিমধ্যে পাঠানো/ডেলিভারি হয়ে গেছে তাই বাতিল করা যাবে না।',
        });
        return;
      }

      const createdMs = order.createdAt ? new Date(order.createdAt).getTime() : 0;
      const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
      if (Date.now() - createdMs > THREE_HOURS_MS) {
        res.status(400).json({
          error:
            'দুঃখিত, অর্ডার করার ৩ ঘণ্টা পর এটি আর বাতিল করা যাবে না। (Sorry, you cannot cancel this order right now after 3 hours.)',
        });
        return;
      }

      const updated = await OrderModel.findByIdAndUpdate(
        id,
        { $set: { status: 'cancelled' } },
        { new: true }
      ).lean();
      res.json(updated ? { ...updated, id: String(updated._id) } : null);
    } catch (err) {
      console.error('Customer order cancel error:', err);
      res.status(500).json({ error: 'অর্ডার বাতিল করা যায়নি।' });
    }
  });

  // Order Creation (requires logged-in customer, server-verified pricing!)
  app.post('/api/orders', requireCustomer, async (req: CustomerAuthenticatedRequest, res) => {
    if (!requireDb(req, res)) return;
    try {
      const customerName = asString(req.body?.customerName);
      const phone = asString(req.body?.phone);
      const district = asString(req.body?.district);
      const address = asString(req.body?.address);
      const zoneId = asString(req.body?.zoneId);
      const note = asString(req.body?.note);
      const rawMethod = asString(req.body?.paymentMethod, 'cod').toLowerCase();
      const paymentMethod = ['cod', 'bkash', 'nagad', 'rocket'].includes(rawMethod)
        ? rawMethod
        : 'cod';
      const paymentSenderPhone = asString(req.body?.paymentSenderPhone);
      const paymentTrxId = asString(req.body?.paymentTrxId);
      const paymentScreenshotUrl = sanitizeUrl(asString(req.body?.paymentScreenshotUrl));
      const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

      if (!customerName || !phone || !address || rawItems.length === 0) {
        res.status(400).json({ error: 'Missing required order fields.' });
        return;
      }

      if (paymentMethod !== 'cod' && !paymentTrxId) {
        res.status(400).json({ error: 'অনুগ্রহ করে পেমেন্ট Transaction ID (TrxID) লিখুন।' });
        return;
      }

      const company = await CompanyInfoModel.findOne({ key: 'main' }).lean();
      const zones = company?.deliveryZones || [];
      const selectedZone = zones.find((z: { id: string }) => z.id === zoneId) ||
        zones[0] || { id: 'outside', label: 'সারা বাংলাদেশ', charge: 120 };
      const freeThreshold = company?.freeDeliveryThreshold ?? 3000;

      const verifiedItems: Array<{
        productId: string;
        code: string;
        nameBn: string;
        size: string;
        color: string;
        price: number;
        quantity: number;
        image: string;
      }> = [];

      let subtotal = 0;

      for (const entry of rawItems) {
        const pid = asString(entry?.productId);
        const code = asString(entry?.code);
        const nameBn = asString(entry?.nameBn);
        const qty = Math.max(1, Math.min(50, Math.floor(asNumber(entry?.quantity, 1))));
        const size = asString(entry?.size, 'ফ্রি সাইজ');
        const color = asString(entry?.color, '');

        let dbProduct = null;
        if (pid && mongoose.Types.ObjectId.isValid(pid)) {
          dbProduct = await ProductModel.findById(pid).lean();
        }
        if (!dbProduct && code) {
          dbProduct = await ProductModel.findOne({ code }).lean();
        }
        if (!dbProduct && nameBn) {
          dbProduct = await ProductModel.findOne({ nameBn }).lean();
        }
        if (!dbProduct) continue;

        subtotal += dbProduct.price * qty;
        verifiedItems.push({
          productId: String(dbProduct._id),
          code: dbProduct.code,
          nameBn: dbProduct.nameBn,
          size,
          color,
          price: dbProduct.price,
          quantity: qty,
          image: dbProduct.image,
        });
      }

      if (verifiedItems.length === 0) {
        res.status(400).json({ error: 'No valid products found in order.' });
        return;
      }

      const deliveryCharge = subtotal >= freeThreshold ? 0 : selectedZone.charge;
      const total = subtotal + deliveryCharge;
      const orderId = `TF-${Math.floor(10000 + Math.random() * 90000)}`;

      const created = await OrderModel.create({
        orderId,
        customerId: req.customer?.customerId || '',
        customerName,
        phone,
        district,
        address,
        zoneId: selectedZone.id,
        zoneLabel: selectedZone.label,
        subtotal,
        deliveryCharge,
        total,
        note,
        items: verifiedItems,
        paymentMethod,
        paymentSenderPhone,
        paymentTrxId,
        paymentScreenshotUrl,
        paymentStatus: 'pending',
        status: 'pending',
      });

      res.status(201).json({
        orderId: created.orderId,
        customerName: created.customerName,
        phone: created.phone,
        address: created.address,
        zoneLabel: created.zoneLabel,
        subtotal: created.subtotal,
        deliveryCharge: created.deliveryCharge,
        total: created.total,
        paymentMethod: created.paymentMethod,
        paymentSenderPhone: created.paymentSenderPhone,
        paymentTrxId: created.paymentTrxId,
        paymentScreenshotUrl: created.paymentScreenshotUrl,
        paymentStatus: created.paymentStatus,
        itemsCount: verifiedItems.reduce((s, i) => s + i.quantity, 0),
        items: verifiedItems,
      });
    } catch (err) {
      console.error('Order creation error:', err);
      res.status(500).json({ error: 'Failed to place order.' });
    }
  });

  // Public Customer Review Submission
  app.post('/api/testimonials', async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const name = asString(req.body?.name);
      const location = asString(req.body?.location, 'বাংলাদেশ');
      const product = asString(req.body?.product);
      const productCode = asString(req.body?.productCode);
      const comment = asString(req.body?.comment);
      const rawRating = Math.round(asNumber(req.body?.rating, 5));
      const rating = Math.max(1, Math.min(5, rawRating));

      if (!name || !comment) {
        res.status(400).json({ error: 'অনুগ্রহ করে আপনার নাম ও মতামত লিখুন।' });
        return;
      }

      const created = await TestimonialModel.create({
        name,
        location: location || 'বাংলাদেশ',
        product,
        productCode,
        rating,
        comment,
        date: new Date().toLocaleDateString('bn-BD', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      });
      res.status(201).json({ ...created.toObject(), id: String(created._id) });
    } catch (err) {
      console.error('Public review submission error:', err);
      res.status(500).json({ error: 'রিভিউ জমা দেওয়া যায়নি। আবার চেষ্টা করুন।' });
    }
  });

  // Public Reseller Application
  app.post('/api/resellers', async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const name = asString(req.body?.name);
      const phone = asString(req.body?.phone);
      const district = asString(req.body?.district);
      const interest = asString(req.body?.interest);

      if (!name || !phone) {
        res.status(400).json({ error: 'Name and phone are required.' });
        return;
      }

      const created = await ResellerModel.create({
        name,
        phone,
        district,
        interest,
        status: 'pending',
      });
      res.status(201).json({ id: String(created._id), name: created.name, phone: created.phone });
    } catch (err) {
      console.error('Reseller submission error:', err);
      res.status(500).json({ error: 'Failed to submit reseller application.' });
    }
  });

  // ───────── AUTH ROUTES ─────────
  app.get('/api/auth/status', async (_req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
    let hasAdminUser = false;
    if (dbConnected) {
      const count = await UserModel.countDocuments({ role: 'admin', active: true });
      hasAdminUser = count > 0;
    }
    res.json({
      dbConnected,
      dbStatus: dbConnected ? 'connected' : dbStatus,
      dbError: dbConnected ? '' : dbErrorMessage,
      needsSetup: dbConnected && !envConfigured && !hasAdminUser,
      envConfigured,
    });
  });

  // First-run admin claim route (locks permanently once an admin exists or ADMIN_PASSWORD is set)
  app.post('/api/auth/setup', async (req, res) => {
    if (!requireDb(req, res)) return;
    if (process.env.ADMIN_PASSWORD?.trim()) {
      res.status(403).json({ error: 'Admin password is managed by environment secrets.' });
      return;
    }
    const existingCount = await UserModel.countDocuments({ role: 'admin' });
    if (existingCount > 0) {
      res.status(403).json({ error: 'Admin account has already been configured.' });
      return;
    }

    const username = asString(req.body?.username).toLowerCase();
    const password = asString(req.body?.password);
    const fullName = asString(req.body?.fullName, 'Store Administrator');
    const email = asString(req.body?.email);

    if (!username || username.length < 3 || password.length < 6) {
      res.status(400).json({ error: 'Username (min 3 chars) and password (min 6 chars) are required.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const created = await UserModel.create({
      username,
      fullName,
      email,
      role: 'admin',
      passwordHash: hash,
      passwordSalt: salt,
      active: true,
    });

    const token = createToken({
      userId: String(created._id),
      username: created.username,
      fullName: created.fullName,
      role: 'admin',
    });

    res.status(201).json({
      token,
      user: {
        id: String(created._id),
        username: created.username,
        fullName: created.fullName,
        role: created.role,
      },
    });
  });

  app.post('/api/auth/login', async (req, res) => {
    if (!requireDb(req, res)) return;
    const username = asString(req.body?.username).toLowerCase();
    const password = asString(req.body?.password);

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    // Check environment-configured admin first (always overrides)
    const envUser = (process.env.ADMIN_USERNAME?.trim() || 'admin').toLowerCase();
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass && timingSafeStringEqual(username, envUser) && timingSafeStringEqual(password, envPass)) {
      const token = createToken({
        userId: 'env-admin',
        username: envUser,
        fullName: 'Primary Administrator',
        role: 'admin',
      });
      res.json({
        token,
        user: {
          id: 'env-admin',
          username: envUser,
          fullName: 'Primary Administrator',
          role: 'admin',
        },
      });
      return;
    }

    // Check MongoDB users collection
    const dbUser = await UserModel.findOne({ username, active: true }).lean();
    if (!dbUser || !verifyPassword(password, dbUser.passwordSalt, dbUser.passwordHash)) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const token = createToken({
      userId: String(dbUser._id),
      username: dbUser.username,
      fullName: dbUser.fullName,
      role: dbUser.role,
    });

    res.json({
      token,
      user: {
        id: String(dbUser._id),
        username: dbUser.username,
        fullName: dbUser.fullName,
        role: dbUser.role,
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  // ───────── PROTECTED ADMIN API ─────────
  app.get('/api/admin/overview', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const [products, categories, orders, resellers, users, testimonials, videoReels] =
        await Promise.all([
          ProductModel.countDocuments(),
          CategoryModel.countDocuments(),
          OrderModel.find().lean(),
          ResellerModel.countDocuments(),
          UserModel.countDocuments(),
          TestimonialModel.countDocuments(),
          VideoReelModel.countDocuments(),
        ]);

      const totalRevenue = orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((s, o) => s + (o.total || 0), 0);
      const pendingOrders = orders.filter((o) => o.status === 'pending').length;

      res.json({
        products,
        categories,
        orders: orders.length,
        pendingOrders,
        totalRevenue,
        resellers,
        users,
        testimonials,
        videoReels,
      });
    } catch (err) {
      console.error('Overview error:', err);
      res.status(500).json({ error: 'Failed to load overview stats.' });
    }
  });

  app.post('/api/admin/seed', requireAdmin, async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const force = asBoolean(req.body?.force, false);
      const result = await seedDatabaseIfEmpty(force);
      res.json({ ok: true, result });
    } catch (err) {
      console.error('Admin seed error:', err);
      res.status(500).json({ error: 'Failed to seed database.' });
    }
  });

  // Company Info
  app.get('/api/admin/company', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const company = await CompanyInfoModel.findOne({ key: 'main' }).lean();
    res.json(company || {});
  });

  app.put('/api/admin/company', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const b = req.body || {};
      const update = {
        nameBn: asString(b.nameBn),
        shortNameBn: asString(b.shortNameBn),
        nameEn: asString(b.nameEn),
        followers: asString(b.followers),
        following: asString(b.following),
        sloganLine1: asString(b.sloganLine1),
        sloganLine2: asString(b.sloganLine2),
        email: asString(b.email),
        primaryPhone: asString(b.primaryPhone),
        primaryPhoneRaw: asString(b.primaryPhoneRaw),
        primaryPhoneIntl: asString(b.primaryPhoneIntl),
        whatsappModerator: asString(b.whatsappModerator),
        directorPhone: asString(b.directorPhone),
        whatsappDirector: asString(b.whatsappDirector),
        ...(typeof b.bkashNumber === 'string' ? { bkashNumber: asString(b.bkashNumber) } : {}),
        ...(typeof b.nagadNumber === 'string' ? { nagadNumber: asString(b.nagadNumber) } : {}),
        ...(typeof b.rocketNumber === 'string' ? { rocketNumber: asString(b.rocketNumber) } : {}),
        locationBn: asString(b.locationBn),
        locationEn: asString(b.locationEn),
        messengerName: asString(b.messengerName),
        ...(typeof b.developerName === 'string' ? { developerName: asString(b.developerName) } : {}),
        ...(typeof b.developerUrl === 'string'
          ? { developerUrl: sanitizeUrl(asString(b.developerUrl)) }
          : {}),
        logoFull: sanitizeUrl(asString(b.logoFull)),
        logoCrest: sanitizeUrl(asString(b.logoCrest)),
        ...(typeof b.categoryBanner === 'string'
          ? { categoryBanner: sanitizeUrl(asString(b.categoryBanner)) }
          : {}),
        ownerLawnPhoto: sanitizeUrl(asString(b.ownerLawnPhoto)),
        ownerNewStock: sanitizeUrl(asString(b.ownerNewStock)),
        ownerParcels: sanitizeUrl(asString(b.ownerParcels)),
        resellerPoster: sanitizeUrl(asString(b.resellerPoster)),
        ...(typeof b.customerReviewPhoto === 'string'
          ? { customerReviewPhoto: sanitizeUrl(asString(b.customerReviewPhoto)) }
          : {}),
        freeDeliveryThreshold: Math.max(0, asNumber(b.freeDeliveryThreshold, 3000)),
      };
      const saved = await CompanyInfoModel.findOneAndUpdate(
        { key: 'main' },
        { $set: update },
        { upsert: true, new: true }
      ).lean();
      res.json(saved);
    } catch (err) {
      console.error('Company update error:', err);
      res.status(500).json({ error: 'Failed to update company info.' });
    }
  });

  // Image & Video Upload Endpoint (Admin — saves to public/uploads and returns public URL)
  app.post('/api/admin/upload', requireAuth, async (req, res) => {
    try {
      const filename = asString(req.body?.filename, 'file');
      const mimeType = asString(req.body?.mimeType).toLowerCase();
      const dataBase64 = asString(req.body?.dataBase64);

      const mimeToExt: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/gif': 'gif',
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'video/quicktime': 'mov',
      };
      const ext = mimeToExt[mimeType];
      if (!ext || !dataBase64) {
        res.status(400).json({ error: 'Valid image (JPG/PNG/WEBP/GIF) or video (MP4/WEBM/MOV) is required.' });
        return;
      }

      const isVideo = mimeType.startsWith('video/');
      const maxBytes = isVideo ? 25 * 1024 * 1024 : 8 * 1024 * 1024;
      const rawBase64 = dataBase64.includes(',') ? dataBase64.split(',').pop() || '' : dataBase64;
      const buffer = Buffer.from(rawBase64, 'base64');
      if (!buffer.length || buffer.length > maxBytes) {
        res.status(400).json({
          error: isVideo ? 'Video size must be under 25 MB.' : 'Image size must be under 8 MB.',
        });
        return;
      }

      const safeBase = filename
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '-')
        .slice(0, 40) || 'upload';
      if (process.env.VERCEL && !isVideo) {
        res.status(201).json({ url: `data:${mimeType};base64,${rawBase64}` });
        return;
      }
      const savedName = `${Date.now()}-${safeBase}.${ext}`;
      const fullPath = path.join(uploadsDir, savedName);
      fs.writeFileSync(fullPath, buffer);

      res.status(201).json({ url: `/uploads/${savedName}` });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({ error: 'Failed to upload file.' });
    }
  });

  // Public Payment Screenshot Upload Endpoint (for checkout customers)
  app.post('/api/uploads/payment-proof', async (req, res) => {
    try {
      const filename = asString(req.body?.filename, 'proof');
      const mimeType = asString(req.body?.mimeType).toLowerCase();
      const dataBase64 = asString(req.body?.dataBase64);

      const mimeToExt: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
      };
      const ext = mimeToExt[mimeType];
      if (!ext || !dataBase64) {
        res.status(400).json({ error: 'Valid screenshot image (JPG, PNG, WEBP) is required.' });
        return;
      }

      const rawBase64 = dataBase64.includes(',') ? dataBase64.split(',').pop() || '' : dataBase64;
      const buffer = Buffer.from(rawBase64, 'base64');
      if (!buffer.length || buffer.length > 8 * 1024 * 1024) {
        res.status(400).json({ error: 'Screenshot size must be under 8 MB.' });
        return;
      }

      const safeBase = filename
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '-')
        .slice(0, 32) || 'proof';
      if (process.env.VERCEL) {
        res.status(201).json({ url: `data:${mimeType};base64,${rawBase64}` });
        return;
      }
      const savedName = `proof-${Date.now()}-${safeBase}.${ext}`;
      const fullPath = path.join(uploadsDir, savedName);
      fs.writeFileSync(fullPath, buffer);

      res.status(201).json({ url: `/uploads/${savedName}` });
    } catch (err) {
      console.error('Payment proof upload error:', err);
      res.status(500).json({ error: 'Failed to upload payment screenshot.' });
    }
  });

  // Categories CRUD
  app.get('/api/admin/categories', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await CategoryModel.find().sort({ createdAt: -1 }).lean();
    res.json(docs.map((c) => ({ ...c, id: String(c._id) })));
  });

  app.post('/api/admin/categories', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const key = asString(req.body?.key).toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const titleBn = asString(req.body?.titleBn);
      const titleEn = asString(req.body?.titleEn);
      const image = sanitizeUrl(asString(req.body?.image));
      if (!key || !titleBn || !titleEn || !image) {
        res.status(400).json({ error: 'Key, Bangla title, English title, and image are required.' });
        return;
      }
      const created = await CategoryModel.create({
        key,
        titleBn,
        titleEn,
        subtitleBn: asString(req.body?.subtitleBn),
        countBn: asString(req.body?.countBn),
        image,
        order: asNumber(req.body?.order, 10),
      });
      res.status(201).json({ ...created.toObject(), id: String(created._id) });
    } catch (err) {
      console.error('Category create error:', err);
      res.status(400).json({ error: 'Failed to create category (key may already exist).' });
    }
  });

  app.put('/api/admin/categories/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const update = {
      titleBn: asString(req.body?.titleBn),
      titleEn: asString(req.body?.titleEn),
      subtitleBn: asString(req.body?.subtitleBn),
      countBn: asString(req.body?.countBn),
      image: sanitizeUrl(asString(req.body?.image)),
      order: asNumber(req.body?.order, 0),
    };
    const updated = await CategoryModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ...updated, id: String(updated._id) });
  });

  app.delete('/api/admin/categories/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    await CategoryModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  // Products CRUD
  app.get('/api/admin/products', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await ProductModel.find().sort({ createdAt: -1 }).lean();
    res.json(docs.map((p) => ({ ...p, id: String(p._id) })));
  });

  app.post('/api/admin/products', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const code = asString(req.body?.code);
      const nameBn = asString(req.body?.nameBn);
      const category = asString(req.body?.category);
      const categoryLabelBn = asString(req.body?.categoryLabelBn);
      const image = sanitizeUrl(asString(req.body?.image));
      const price = Math.max(0, asNumber(req.body?.price, 0));

      if (!code || !nameBn || !category || !image || price <= 0) {
        res.status(400).json({ error: 'Code, name, category, valid price, and image are required.' });
        return;
      }

      const originalPriceNum = asNumber(req.body?.originalPrice, 0);
      const created = await ProductModel.create({
        code,
        nameBn,
        category,
        categoryLabelBn: categoryLabelBn || category,
        price,
        originalPrice: originalPriceNum > 0 ? originalPriceNum : undefined,
        fabricBn: asString(req.body?.fabricBn),
        descriptionBn: asString(req.body?.descriptionBn),
        sizes: asStringArray(req.body?.sizes, ['ফ্রি সাইজ']),
        colors: asStringArray(req.body?.colors, []),
        tag: asString(req.body?.tag),
        stockCount: Math.max(0, Math.floor(asNumber(req.body?.stockCount, 10))),
        image,
        featured: asBoolean(req.body?.featured, false),
      });
      res.status(201).json({ ...created.toObject(), id: String(created._id) });
    } catch (err) {
      console.error('Product create error:', err);
      res.status(400).json({ error: 'Failed to create product (code may already exist).' });
    }
  });

  app.put('/api/admin/products/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const originalPriceNum = asNumber(req.body?.originalPrice, 0);
    const update = {
      code: asString(req.body?.code),
      nameBn: asString(req.body?.nameBn),
      category: asString(req.body?.category),
      categoryLabelBn: asString(req.body?.categoryLabelBn),
      price: Math.max(0, asNumber(req.body?.price, 0)),
      originalPrice: originalPriceNum > 0 ? originalPriceNum : undefined,
      fabricBn: asString(req.body?.fabricBn),
      descriptionBn: asString(req.body?.descriptionBn),
      sizes: asStringArray(req.body?.sizes, ['ফ্রি সাইজ']),
      colors: asStringArray(req.body?.colors, []),
      tag: asString(req.body?.tag),
      stockCount: Math.max(0, Math.floor(asNumber(req.body?.stockCount, 0))),
      image: sanitizeUrl(asString(req.body?.image)),
      featured: asBoolean(req.body?.featured, false),
    };
    const updated = await ProductModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ...updated, id: String(updated._id) });
  });

  app.delete('/api/admin/products/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    await ProductModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  // Video Reels CRUD
  app.get('/api/admin/video-reels', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await VideoReelModel.find().sort({ createdAt: -1 }).lean();
    res.json(docs.map((v) => ({ ...v, id: String(v._id) })));
  });

  app.post('/api/admin/video-reels', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const title = asString(req.body?.title);
    const image = sanitizeUrl(asString(req.body?.image));
    if (!title || !image) {
      res.status(400).json({ error: 'Title and image are required.' });
      return;
    }
    const created = await VideoReelModel.create({
      duration: asString(req.body?.duration, '০:৪৫'),
      tag: asString(req.body?.tag, 'শোরুম রিল'),
      title,
      caption: asString(req.body?.caption),
      image,
      videoUrl: sanitizeUrl(asString(req.body?.videoUrl)),
      positionClass: asString(req.body?.positionClass, 'object-top'),
      linkedProductCode: asString(req.body?.linkedProductCode),
      order: asNumber(req.body?.order, 10),
    });
    res.status(201).json({ ...created.toObject(), id: String(created._id) });
  });

  app.put('/api/admin/video-reels/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid reel ID.' });
      return;
    }
    const title = asString(req.body?.title);
    const image = sanitizeUrl(asString(req.body?.image));
    if (!title || !image) {
      res.status(400).json({ error: 'Title and image are required.' });
      return;
    }
    const update = {
      duration: asString(req.body?.duration, '০:৪৫'),
      tag: asString(req.body?.tag, 'শোরুম রিল'),
      title,
      caption: asString(req.body?.caption),
      image,
      videoUrl: sanitizeUrl(asString(req.body?.videoUrl)),
      positionClass: asString(req.body?.positionClass, 'object-top'),
      linkedProductCode: asString(req.body?.linkedProductCode),
      order: asNumber(req.body?.order, 10),
    };
    const updated = await VideoReelModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: 'Video reel not found.' });
      return;
    }
    res.json({ ...updated, id: String(updated._id) });
  });

  app.delete('/api/admin/video-reels/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid reel ID.' });
      return;
    }
    await VideoReelModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  // Testimonials CRUD
  app.get('/api/admin/testimonials', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await TestimonialModel.find().sort({ createdAt: -1 }).lean();
    res.json(docs.map((t) => ({ ...t, id: String(t._id) })));
  });

  app.post('/api/admin/testimonials', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const name = asString(req.body?.name);
    const location = asString(req.body?.location);
    const comment = asString(req.body?.comment);
    if (!name || !comment) {
      res.status(400).json({ error: 'Name and comment are required.' });
      return;
    }
    const created = await TestimonialModel.create({
      name,
      location: location || 'বাংলাদেশ',
      product: asString(req.body?.product),
      comment,
      date: asString(req.body?.date, 'ভেরিফায়েড ক্রেতা'),
    });
    res.status(201).json({ ...created.toObject(), id: String(created._id) });
  });

  app.delete('/api/admin/testimonials/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid testimonial ID.' });
      return;
    }
    await TestimonialModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  // Orders Management
  app.get('/api/admin/orders', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await OrderModel.find().sort({ createdAt: -1 }).lean();
    res.json(docs.map((o) => ({ ...o, id: String(o._id) })));
  });

  app.patch('/api/admin/orders/:id/status', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    const status = asString(req.body?.status);
    const paymentStatus = asString(req.body?.paymentStatus);
    const allowedStatus = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    const allowedPayStatus = ['pending', 'approved', 'rejected'];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }
    const update: Record<string, string> = {};
    if (status) {
      if (!allowedStatus.includes(status)) {
        res.status(400).json({ error: 'Invalid order status.' });
        return;
      }
      update.status = status;
    }
    if (paymentStatus) {
      if (!allowedPayStatus.includes(paymentStatus)) {
        res.status(400).json({ error: 'Invalid payment status.' });
        return;
      }
      update.paymentStatus = paymentStatus;
    }
    if (Object.keys(update).length === 0) {
      res.status(400).json({ error: 'No valid status field provided.' });
      return;
    }
    const updated = await OrderModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    res.json(updated ? { ...updated, id: String(updated._id) } : null);
  });

  app.delete('/api/admin/orders/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }
    await OrderModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  // Reseller Applications Management
  app.get('/api/admin/resellers', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await ResellerModel.find().sort({ createdAt: -1 }).lean();
    res.json(docs.map((r) => ({ ...r, id: String(r._id) })));
  });

  app.patch('/api/admin/resellers/:id/status', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    const status = asString(req.body?.status);
    const allowed = ['pending', 'approved', 'rejected'];
    if (!mongoose.Types.ObjectId.isValid(id) || !allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid reseller ID or status.' });
      return;
    }
    const updated = await ResellerModel.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean();
    res.json(updated ? { ...updated, id: String(updated._id) } : null);
  });

  app.delete('/api/admin/resellers/:id', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid reseller ID.' });
      return;
    }
    await ResellerModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  // Registered Customers List & Management (Admin)
  app.get('/api/admin/customers', requireAuth, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await CustomerModel.find()
      .select('-passwordHash -passwordSalt')
      .sort({ createdAt: -1 })
      .lean();
    res.json(docs.map((c) => ({ ...c, id: String(c._id) })));
  });

  app.put('/api/admin/customers/:id', requireAdmin, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid customer ID.' });
      return;
    }
    const existing = await CustomerModel.findById(id).lean();
    if (!existing) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    const update: Record<string, unknown> = {};
    if (typeof req.body?.fullName === 'string') update.fullName = asString(req.body.fullName);
    if (typeof req.body?.phone === 'string') update.phone = asString(req.body.phone).replace(/[^\d+]/g, '');
    if (typeof req.body?.email === 'string') update.email = asString(req.body.email).toLowerCase();
    if (typeof req.body?.address === 'string') update.address = asString(req.body.address);
    const nextRole = typeof req.body?.role === 'string' ? asString(req.body.role).toLowerCase() : '';
    if (nextRole && ['customer', 'admin', 'moderator', 'editor'].includes(nextRole)) {
      update.role = nextRole;
    }
    if (typeof req.body?.password === 'string' && req.body.password.trim().length >= 6) {
      const { salt, hash } = hashPassword(req.body.password.trim());
      update.passwordSalt = salt;
      update.passwordHash = hash;
    }
    const updated = await CustomerModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }

    // Sync promoted/demoted role into staff UserModel so they can log in to /admin with the same password
    if (nextRole && ['customer', 'admin', 'moderator', 'editor'].includes(nextRole)) {
      const loginUsername = (updated.email || updated.phone || '').toLowerCase().trim();
      if (loginUsername) {
        if (nextRole === 'customer') {
          await UserModel.updateMany(
            { $or: [{ username: loginUsername }, { username: updated.phone }, { email: updated.email }] },
            { $set: { active: false } }
          );
        } else {
          await UserModel.findOneAndUpdate(
            { username: loginUsername },
            {
              $set: {
                fullName: updated.fullName,
                email: updated.email || '',
                role: nextRole,
                passwordHash: updated.passwordHash,
                passwordSalt: updated.passwordSalt,
                active: true,
              },
            },
            { upsert: true }
          );
        }
      }
    }

    res.json({
      id: String(updated._id),
      fullName: updated.fullName,
      phone: updated.phone,
      email: updated.email,
      address: updated.address,
      photoUrl: updated.photoUrl,
      role: updated.role || 'customer',
      createdAt: updated.createdAt,
    });
  });

  app.delete('/api/admin/customers/:id', requireAdmin, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid customer ID.' });
      return;
    }
    await CustomerModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  // Users Management (Admin Role Only, never exposes hashes)
  app.get('/api/admin/users', requireAdmin, async (req, res) => {
    if (!requireDb(req, res)) return;
    const docs = await UserModel.find()
      .select('-passwordHash -passwordSalt')
      .sort({ createdAt: -1 })
      .lean();
    res.json(docs.map((u) => ({ ...u, id: String(u._id) })));
  });

  app.post('/api/admin/users', requireAdmin, async (req, res) => {
    if (!requireDb(req, res)) return;
    try {
      const username = asString(req.body?.username).toLowerCase();
      const fullName = asString(req.body?.fullName);
      const email = asString(req.body?.email);
      const role = asString(req.body?.role, 'moderator');
      const password = asString(req.body?.password);

      if (!username || !fullName || password.length < 6) {
        res.status(400).json({ error: 'Username, full name, and password (min 6 chars) are required.' });
        return;
      }
      if (!['admin', 'moderator', 'editor'].includes(role)) {
        res.status(400).json({ error: 'Invalid role.' });
        return;
      }

      const { salt, hash } = hashPassword(password);
      const created = await UserModel.create({
        username,
        fullName,
        email,
        role,
        passwordHash: hash,
        passwordSalt: salt,
        active: true,
      });

      res.status(201).json({
        id: String(created._id),
        username: created.username,
        fullName: created.fullName,
        email: created.email,
        role: created.role,
        active: created.active,
      });
    } catch (err) {
      console.error('User create error:', err);
      res.status(400).json({ error: 'Failed to create user (username may already exist).' });
    }
  });

  app.patch('/api/admin/users/:id', requireAdmin, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    const update: Record<string, unknown> = {};
    if (typeof req.body?.active === 'boolean') update.active = req.body.active;
    if (typeof req.body?.role === 'string' && ['admin', 'moderator', 'editor'].includes(req.body.role)) {
      update.role = req.body.role;
    }
    if (typeof req.body?.password === 'string' && req.body.password.trim().length >= 6) {
      const { salt, hash } = hashPassword(req.body.password.trim());
      update.passwordSalt = salt;
      update.passwordHash = hash;
    }
    const updated = await UserModel.findByIdAndUpdate(id, { $set: update }, { new: true })
      .select('-passwordHash -passwordSalt')
      .lean();
    res.json(updated ? { ...updated, id: String(updated._id) } : null);
  });

  app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
    if (!requireDb(req, res)) return;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    await UserModel.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  return app;
}

const app = createApp();

export default app;

async function startServer() {
  writeServerLog(
    'INFO',
    `Booting server.ts | NODE_ENV=${process.env.NODE_ENV || 'unset'} | PORT=${PORT} | MONGODB_URI_SET=${Boolean(
      process.env.MONGODB_URI?.trim()
    )}`
  );
  await connectMongoDB();

  // ───────── VITE MIDDLEWARE (DEV) / STATIC DIST (PROD) ─────────
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist', 'index.html'));
  writeServerLog('INFO', `Mode: ${isProd ? 'production (static dist)' : 'development (vite middleware)'}`);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    writeServerLog('INFO', `Tawhid Fashion House running on http://0.0.0.0:${PORT}`);
  });
  server.on('error', (err) => {
    writeServerLog('ERROR', `HTTP server listen error on port ${PORT}`, err);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    writeServerLog('ERROR', 'Fatal server startup error', err);
    process.exit(1);
  });
}
