export type CategoryKey = string;

export interface DeliveryZone {
  id: string;
  label: string;
  charge: number;
  eta: string;
}

export interface CompanyInfo {
  nameBn: string;
  shortNameBn: string;
  nameEn: string;
  followers: string;
  following: string;
  sloganLine1: string;
  sloganLine2: string;
  email: string;
  primaryPhone: string;
  primaryPhoneRaw: string;
  primaryPhoneIntl: string;
  whatsappModerator: string;
  directorPhone: string;
  whatsappDirector: string;
  bkashNumber?: string;
  nagadNumber?: string;
  rocketNumber?: string;
  locationBn: string;
  locationEn: string;
  messengerName: string;
  developerName: string;
  developerUrl: string;
  logoFull: string;
  logoCrest: string;
  categoryBanner: string;
  ownerLawnPhoto: string;
  ownerNewStock: string;
  ownerParcels: string;
  resellerPoster: string;
  customerReviewPhoto: string;
  freeDeliveryThreshold: number;
  deliveryZones: DeliveryZone[];
}

export interface CategoryItem {
  id: string;
  key: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  countBn: string;
  image: string;
  order?: number;
}

export interface Product {
  id: string;
  code: string;
  nameBn: string;
  category: string;
  categoryLabelBn: string;
  price: number;
  originalPrice?: number;
  fabricBn: string;
  descriptionBn: string;
  sizes: string[];
  colors?: string[];
  tag?: string;
  stockCount: number;
  image: string;
  featured?: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  product: string;
  productCode?: string;
  rating?: number;
  comment: string;
  date: string;
}

export interface VideoReelItem {
  id: string;
  duration: string;
  tag: string;
  title: string;
  caption: string;
  image: string;
  videoUrl?: string;
  positionClass?: string;
  linkedProductCode?: string;
  order?: number;
}

export interface CartItem {
  product: Product;
  size: string;
  color?: string;
  quantity: number;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaNumber(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatBDT(amount: number): string {
  const formatted = amount.toLocaleString('en-IN');
  return `৳${toBanglaNumber(formatted)}`;
}

export function buildWhatsAppLink(phoneDigits: string, message: string): string {
  const cleanDigits = String(phoneDigits || '').replace(/[^\d]/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function safeExternalUrl(url: string): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') return trimmed;
    return '#';
  } catch {
    return '#';
  }
}
