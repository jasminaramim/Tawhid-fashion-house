import mongoose, { Schema } from 'mongoose';

const CompanyInfoSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    nameBn: { type: String, required: true },
    shortNameBn: { type: String, required: true },
    nameEn: { type: String, required: true },
    followers: { type: String, default: '14K' },
    following: { type: String, default: '10' },
    sloganLine1: { type: String, required: true },
    sloganLine2: { type: String, required: true },
    email: { type: String, required: true },
    primaryPhone: { type: String, required: true },
    primaryPhoneRaw: { type: String, required: true },
    primaryPhoneIntl: { type: String, default: '' },
    whatsappModerator: { type: String, required: true },
    directorPhone: { type: String, required: true },
    whatsappDirector: { type: String, required: true },
    bkashNumber: { type: String, default: '01853-766006' },
    nagadNumber: { type: String, default: '01853-766006' },
    rocketNumber: { type: String, default: '01853-766006' },
    locationBn: { type: String, required: true },
    locationEn: { type: String, default: '' },
    messengerName: { type: String, default: '' },
    developerName: { type: String, default: '' },
    developerUrl: { type: String, default: '' },
    logoFull: { type: String, default: '' },
    logoCrest: { type: String, default: '' },
    categoryBanner: { type: String, default: '' },
    ownerLawnPhoto: { type: String, default: '' },
    ownerNewStock: { type: String, default: '' },
    ownerParcels: { type: String, default: '' },
    resellerPoster: { type: String, default: '' },
    customerReviewPhoto: { type: String, default: '' },
    freeDeliveryThreshold: { type: Number, default: 3000 },
    deliveryZones: {
      type: [
        {
          id: { type: String, required: true },
          label: { type: String, required: true },
          charge: { type: Number, required: true },
          eta: { type: String, required: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const CategorySchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    titleBn: { type: String, required: true, trim: true },
    titleEn: { type: String, required: true, trim: true },
    subtitleBn: { type: String, default: '' },
    countBn: { type: String, default: '' },
    image: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ProductSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    nameBn: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    categoryLabelBn: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    fabricBn: { type: String, default: '' },
    descriptionBn: { type: String, default: '' },
    sizes: { type: [String], default: ['ফ্রি সাইজ'] },
    colors: { type: [String], default: [] },
    tag: { type: String, default: '' },
    stockCount: { type: Number, required: true, default: 10, min: 0 },
    image: { type: String, required: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const TestimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    product: { type: String, default: '' },
    productCode: { type: String, default: '' },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    comment: { type: String, required: true },
    date: { type: String, default: 'ভেরিফায়েড ক্রেতা' },
  },
  { timestamps: true }
);

const VideoReelSchema = new Schema(
  {
    duration: { type: String, default: '০:৪৫' },
    tag: { type: String, required: true },
    title: { type: String, required: true },
    caption: { type: String, default: '' },
    image: { type: String, required: true },
    videoUrl: { type: String, default: '' },
    positionClass: { type: String, default: 'object-top' },
    linkedProductCode: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const OrderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    code: { type: String, required: true },
    nameBn: { type: String, required: true },
    size: { type: String, default: 'ফ্রি সাইজ' },
    color: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderId: { type: String, required: true, unique: true },
    customerId: { type: String, default: '', index: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    district: { type: String, default: '' },
    address: { type: String, required: true, trim: true },
    zoneId: { type: String, required: true },
    zoneLabel: { type: String, required: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    note: { type: String, default: '' },
    items: { type: [OrderItemSchema], required: true },
    paymentMethod: {
      type: String,
      enum: ['cod', 'bkash', 'nagad', 'rocket'],
      default: 'cod',
    },
    paymentSenderPhone: { type: String, default: '' },
    paymentTrxId: { type: String, default: '' },
    paymentScreenshotUrl: { type: String, default: '' },
    paymentStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

const ResellerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    district: { type: String, default: '' },
    interest: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

const UserSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'editor'],
      default: 'moderator',
    },
    passwordHash: { type: String, required: true },
    passwordSalt: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const CustomerSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: '' },
    role: {
      type: String,
      enum: ['customer', 'admin', 'moderator', 'editor'],
      default: 'customer',
    },
    passwordHash: { type: String, required: true },
    passwordSalt: { type: String, required: true },
  },
  { timestamps: true }
);

export const CompanyInfoModel =
  mongoose.models.CompanyInfo || mongoose.model('CompanyInfo', CompanyInfoSchema);
export const CategoryModel =
  mongoose.models.Category || mongoose.model('Category', CategorySchema);
export const ProductModel =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const TestimonialModel =
  mongoose.models.Testimonial || mongoose.model('Testimonial', TestimonialSchema);
export const VideoReelModel =
  mongoose.models.VideoReel || mongoose.model('VideoReel', VideoReelSchema);
export const OrderModel =
  mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const ResellerModel =
  mongoose.models.Reseller || mongoose.model('Reseller', ResellerSchema);
export const UserModel =
  mongoose.models.User || mongoose.model('User', UserSchema);
export const CustomerModel =
  mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
