import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Database,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Users,
  Video,
  X,
  Edit3,
  ArrowLeft,
  ShieldCheck,
  Upload,
  Menu,
} from 'lucide-react';
import {
  type CategoryItem,
  type CompanyInfo,
  formatBDT,
  type Product,
  type TestimonialItem,
  type VideoReelItem,
} from '../../data/storeData';

type TabKey =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'resellers'
  | 'company'
  | 'reels'
  | 'testimonials'
  | 'users';

interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'moderator' | 'editor';
}

interface OrderRecord {
  id: string;
  orderId: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  zoneLabel: string;
  subtotal?: number;
  deliveryCharge?: number;
  total: number;
  status: string;
  paymentMethod?: 'cod' | 'bkash' | 'nagad' | 'rocket';
  paymentSenderPhone?: string;
  paymentTrxId?: string;
  paymentScreenshotUrl?: string;
  paymentStatus?: 'pending' | 'approved' | 'rejected';
  note: string;
  items: Array<{
    code?: string;
    nameBn: string;
    size: string;
    color?: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
  createdAt?: string;
}

interface ResellerRecord {
  id: string;
  name: string;
  phone: string;
  district: string;
  interest: string;
  status: string;
  createdAt?: string;
}

interface UserRecord {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: 'admin' | 'moderator' | 'editor';
  active: boolean;
}

interface CustomerRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  photoUrl?: string;
  role?: 'customer' | 'admin' | 'moderator' | 'editor';
  createdAt?: string;
}

interface AdminDashboardProps {
  onBackToStore: () => void;
  onDataChanged: () => Promise<void>;
}

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string | null;
  onNotify: (msg: string) => void;
  className?: string;
}

function ImageUploadField({
  label,
  value,
  onChange,
  token,
  onNotify,
  className = '',
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;
    if (!file.type.startsWith('image/')) {
      onNotify('অনুগ্রহ করে একটি বৈধ ছবি (JPG/PNG/WEBP/GIF) নির্বাচন করুন।');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      onNotify('ছবির সাইজ ৮ MB এর কম হতে হবে।');
      return;
    }
    setUploading(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        onNotify(data.error || 'ছবি আপলোড করা যায়নি।');
        return;
      }
      onChange(data.url);
      onNotify('ছবি সফলভাবে আপলোড হয়েছে! সেভ বাটনে ক্লিক করে নিশ্চিত করুন।');
    } catch {
      onNotify('ছবি আপলোডের সময় নেটওয়ার্ক ত্রুটি হয়েছে।');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="block text-xs text-[#7D6A5B] font-medium">{label}</label>
      <div className="flex items-center gap-2">
        {value ? (
          <img
            src={value}
            alt={label}
            className="w-11 h-11 rounded-lg object-cover border border-[#DCCFB9] shrink-0 bg-[#FAF7F2]"
          />
        ) : (
          <div className="w-11 h-11 rounded-lg border border-dashed border-[#DCCFB9] bg-[#FAF7F2] shrink-0 flex items-center justify-center text-[#9A8575] text-[10px]">
            ছবি
          </div>
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Image URL বা আপলোড করুন"
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
        />
        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#07291F] hover:bg-[#0D3D2E] text-[#F3E2BE] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'আপলোড...' : 'আপলোড'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            disabled={uploading}
            onChange={handleFileChange}
          />
        </label>
      </div>
    </div>
  );
}

function VideoUploadField({
  label,
  value,
  onChange,
  token,
  onNotify,
  className = '',
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;
    if (!file.type.startsWith('video/')) {
      onNotify('অনুগ্রহ করে একটি বৈধ ভিডিও (MP4/WEBM/MOV) নির্বাচন করুন।');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      onNotify('ভিডিও সাইজ ২৫ MB এর কম হতে হবে।');
      return;
    }
    setUploading(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        onNotify(data.error || 'ভিডিও আপলোড করা যায়নি।');
        return;
      }
      onChange(data.url);
      onNotify('ভিডিও সফলভাবে আপলোড হয়েছে! এখন "+ ভিডিও রিল যোগ করুন" বাটনে ক্লিক করুন।');
    } catch {
      onNotify('ভিডিও আপলোডের সময় নেটওয়ার্ক ত্রুটি হয়েছে।');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="block text-xs text-[#7D6A5B] font-medium">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Video URL বা সরাসরি ভিডিও আপলোড করুন (MP4/WEBM, সর্বোচ্চ ২৫ MB)"
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
        />
        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'আপলোড হচ্ছে...' : 'ভিডিও আপলোড'}</span>
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            disabled={uploading}
            onChange={handleFileChange}
          />
        </label>
      </div>
      {value && (
        <video
          src={value}
          controls
          className="mt-2 max-h-40 rounded-lg border border-[#DCCFB9] bg-black"
        />
      )}
    </div>
  );
}

const ADMIN_TOKEN_KEY = 'tawhid_admin_token_v1';
const ADMIN_USER_KEY = 'tawhid_admin_user_v1';

export function AdminDashboard({ onBackToStore, onDataChanged }: AdminDashboardProps) {
  // Persist Bearer session token in localStorage so page refresh/HMR does not log out admin
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ADMIN_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem(ADMIN_USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });
  const [authStatus, setAuthStatus] = useState<{
    checked: boolean;
    dbConnected: boolean;
    dbError: string;
    needsSetup: boolean;
  }>({ checked: false, dbConnected: false, dbError: '', needsSetup: false });

  // Login / first-run setup form
  const [loginUsername, setLoginUsername] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('');
  const [setupFullName, setSetupFullName] = useState('Store Administrator');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [overview, setOverview] = useState<Record<string, number>>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [resellers, setResellers] = useState<ResellerRecord[]>([]);
  const [reels, setReels] = useState<VideoReelItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [companyForm, setCompanyForm] = useState<Partial<CompanyInfo>>({});

  // Create/Edit modals
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    code: '',
    nameBn: '',
    category: 'three-piece',
    categoryLabelBn: 'থ্রি-পিস',
    price: '',
    originalPrice: '',
    fabricBn: '',
    descriptionBn: '',
    sizes: 'আনস্টিচড (ফ্রি সাইজ), M (রেডি), L (রেডি)',
    colors: '',
    tag: '',
    stockCount: '10',
    image: '/assets/enhanced/prod_pink_3piece.jpg',
    featured: false,
  });

  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    key: '',
    titleBn: '',
    titleEn: '',
    subtitleBn: '',
    countBn: '',
    image: '/assets/enhanced/cat_3piece.jpg',
    order: '1',
  });

  const [editingReelId, setEditingReelId] = useState<string | null>(null);
  const [reelForm, setReelForm] = useState({
    title: '',
    tag: 'শোরুম লাইভ রিল',
    duration: '০:৪৫',
    caption: '',
    image: '/assets/enhanced/video_reel_teal.jpg',
    videoUrl: '',
    linkedProductCode: '',
    order: '1',
  });

  const [reviewForm, setReviewForm] = useState({
    name: '',
    location: '',
    product: '',
    comment: '',
    date: 'ভেরিফায়েড ক্রেতা',
  });

  const [userForm, setUserForm] = useState({
    username: '',
    fullName: '',
    email: '',
    role: 'moderator',
    password: '',
  });

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3000);
  };

  const apiFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options.headers as Record<string, string>) || {}),
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Request failed');
      return data;
    },
    [token]
  );

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      const data = await res.json();
      setAuthStatus({
        checked: true,
        dbConnected: Boolean(data.dbConnected),
        dbError: data.dbError || '',
        needsSetup: Boolean(data.needsSetup),
      });
    } catch {
      setAuthStatus({
        checked: true,
        dbConnected: false,
        dbError: 'Could not reach backend server.',
        needsSetup: false,
      });
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  // Verify persisted session token on mount; clear only if expired/rejected (401)
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          setToken(null);
          setUser(null);
          try {
            localStorage.removeItem(ADMIN_TOKEN_KEY);
            localStorage.removeItem(ADMIN_USER_KEY);
          } catch {
            // ignore
          }
          return;
        }
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.user) {
            setUser(data.user);
            try {
              localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user));
            } catch {
              // ignore
            }
          }
        }
      })
      .catch(() => {
        // Ignore transient network errors so admin stays logged in
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const loadAllAdminData = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    try {
      const [ov, prods, cats, ords, resl, comp, vReels, revs] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch('/api/admin/products'),
        apiFetch('/api/admin/categories'),
        apiFetch('/api/admin/orders'),
        apiFetch('/api/admin/resellers'),
        apiFetch('/api/admin/company'),
        apiFetch('/api/admin/video-reels'),
        apiFetch('/api/admin/testimonials'),
      ]);
      setOverview(ov);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setResellers(resl);
      setCompanyForm(comp || {});
      setReels(vReels);
      setTestimonials(revs);
      if (user?.role === 'admin') {
        const [usrList, custList] = await Promise.all([
          apiFetch('/api/admin/users').catch(() => []),
          apiFetch('/api/admin/customers').catch(() => []),
        ]);
        setUsers(usrList);
        setCustomers(custList);
      }
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setBusy(false);
    }
  }, [apiFetch, token, user?.role]);

  useEffect(() => {
    if (token) loadAllAdminData();
  }, [token, loadAllAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint = authStatus.needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const payload = authStatus.needsSetup
        ? { username: loginUsername, password: loginPassword, fullName: setupFullName }
        : { username: loginUsername, password: loginPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      setToken(data.token);
      setUser(data.user);
      try {
        localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user));
      } catch {
        // ignore storage quota errors
      }
      setLoginPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
    } catch {
      // ignore
    }
    setProducts([]);
    setOrders([]);
  };

  const handleSeedDatabase = async (force = false) => {
    setBusy(true);
    try {
      await apiFetch('/api/admin/seed', {
        method: 'POST',
        body: JSON.stringify({ force }),
      });
      showNotice('MongoDB-তে সব ডেটা সফলভাবে পুশ হয়েছে!');
      await loadAllAdminData();
      await onDataChanged();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Seed failed');
    } finally {
      setBusy(false);
    }
  };

  const openAddProduct = () => {
    setEditingProductId(null);
    const defaultCat = categories[0];
    setProductForm({
      code: `TF-${Math.floor(1050 + Math.random() * 8900)}`,
      nameBn: '',
      category: defaultCat?.key || 'three-piece',
      categoryLabelBn: defaultCat?.titleBn || 'থ্রি-পিস',
      price: '',
      originalPrice: '',
      fabricBn: '১০০% পিওর কটন',
      descriptionBn: '',
      sizes: 'আনস্টিচড (ফ্রি সাইজ), M, L, XL',
      colors: '',
      tag: '',
      stockCount: '10',
      image: '/assets/enhanced/prod_pink_3piece.jpg',
      featured: false,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      code: p.code,
      nameBn: p.nameBn,
      category: p.category,
      categoryLabelBn: p.categoryLabelBn,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      fabricBn: p.fabricBn || '',
      descriptionBn: p.descriptionBn || '',
      sizes: (p.sizes || []).join(', '),
      colors: (p.colors || []).join(', '),
      tag: p.tag || '',
      stockCount: String(p.stockCount),
      image: p.image,
      featured: Boolean(p.featured),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const catMeta = categories.find((c) => c.key === productForm.category);
      const body = {
        ...productForm,
        categoryLabelBn: catMeta?.titleBn || productForm.categoryLabelBn,
        price: Number(productForm.price),
        originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
        stockCount: Number(productForm.stockCount),
        sizes: productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
        colors: productForm.colors.split(',').map((c) => c.trim()).filter(Boolean),
      };
      if (editingProductId) {
        await apiFetch(`/api/admin/products/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        });
        showNotice('পণ্য আপডেট হয়েছে!');
      } else {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        showNotice('নতুন পণ্য যুক্ত হয়েছে!');
      }
      setProductModalOpen(false);
      await loadAllAdminData();
      await onDataChanged();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleDelete = async (endpoint: string, successMsg: string) => {
    try {
      await apiFetch(endpoint, { method: 'DELETE' });
      showNotice(successMsg);
      await loadAllAdminData();
      await onDataChanged();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCategoryForm({
      key: '',
      titleBn: '',
      titleEn: '',
      subtitleBn: '',
      countBn: '',
      image: '/assets/enhanced/cat_3piece.jpg',
      order: String(categories.length + 1),
    });
  };

  const openEditCategory = (cat: CategoryItem) => {
    setEditingCategoryId(cat.id);
    setCategoryForm({
      key: cat.key || '',
      titleBn: cat.titleBn || '',
      titleEn: cat.titleEn || '',
      subtitleBn: cat.subtitleBn || '',
      countBn: cat.countBn || '',
      image: cat.image || '',
      order: String(cat.order ?? 1),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategoryId) {
        await apiFetch(`/api/admin/categories/${editingCategoryId}`, {
          method: 'PUT',
          body: JSON.stringify({ ...categoryForm, order: Number(categoryForm.order) }),
        });
        showNotice('ক্যাটাগরি আপডেট হয়েছে!');
      } else {
        await apiFetch('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify({ ...categoryForm, order: Number(categoryForm.order) }),
        });
        showNotice('নতুন ক্যাটাগরি যুক্ত হয়েছে!');
      }
      resetCategoryForm();
      await loadAllAdminData();
      await onDataChanged();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/company', {
        method: 'PUT',
        body: JSON.stringify(companyForm),
      });
      showNotice('কোম্পানির তথ্য সেভ হয়েছে!');
      await onDataChanged();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const resetReelForm = () => {
    setEditingReelId(null);
    setReelForm({
      title: '',
      tag: 'শোরুম লাইভ রিল',
      duration: '০:৪৫',
      caption: '',
      image: '/assets/enhanced/video_reel_teal.jpg',
      videoUrl: '',
      linkedProductCode: '',
      order: String(reels.length + 1),
    });
  };

  const openEditReel = (reel: VideoReelItem) => {
    setEditingReelId(reel.id);
    setReelForm({
      title: reel.title || '',
      tag: reel.tag || 'শোরুম লাইভ রিল',
      duration: reel.duration || '০:৪৫',
      caption: reel.caption || '',
      image: reel.image || '',
      videoUrl: reel.videoUrl || '',
      linkedProductCode: reel.linkedProductCode || '',
      order: String(reel.order ?? 1),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateReel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingReelId) {
        await apiFetch(`/api/admin/video-reels/${editingReelId}`, {
          method: 'PUT',
          body: JSON.stringify({ ...reelForm, order: Number(reelForm.order) }),
        });
        showNotice('ভিডিও রিল আপডেট হয়েছে!');
      } else {
        await apiFetch('/api/admin/video-reels', {
          method: 'POST',
          body: JSON.stringify({ ...reelForm, order: Number(reelForm.order) }),
        });
        showNotice('নতুন ভিডিও রিল যুক্ত হয়েছে!');
      }
      resetReelForm();
      await loadAllAdminData();
      await onDataChanged();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/testimonials', {
        method: 'POST',
        body: JSON.stringify(reviewForm),
      });
      setReviewForm({ name: '', location: '', product: '', comment: '', date: 'ভেরিফায়েড ক্রেতা' });
      showNotice('নতুন রিভিউ যুক্ত হয়েছে!');
      await loadAllAdminData();
      await onDataChanged();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Create failed');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(userForm),
      });
      setUserForm({ username: '', fullName: '', email: '', role: 'moderator', password: '' });
      showNotice('নতুন ইউজার তৈরি হয়েছে!');
      await loadAllAdminData();
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'User create failed');
    }
  };

  // ───────── LOGIN / FIRST-RUN SETUP SCREEN ─────────
  if (!token || !user) {
    return (
      <div className="min-h-screen bg-[#140308] text-[#F8EFE0] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#1F060E] border border-[#C9A25E]/35 rounded-2xl p-7 sm:p-9 shadow-2xl">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs text-[#E4C993] hover:text-white mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>স্টোরে ফিরে যান</span>
          </button>

          <div className="flex items-center gap-3 mb-5">
            <img
              src="/assets/enhanced/logo_crest.jpg"
              alt="Logo"
              className="w-12 h-12 rounded-full object-cover border border-[#C9A25E]/60"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#FFF9EE]">
                অ্যাডমিন ড্যাশবোর্ড
              </h1>
              <p className="text-xs text-[#E4C993]">তাওহীদ ফ্যাশন হাউজ · MongoDB CMS</p>
            </div>
          </div>

          {!authStatus.checked ? (
            <p className="text-sm text-[#D6C6AD] py-6 text-center">সার্ভার ও ডেটাবেস যাচাই হচ্ছে...</p>
          ) : !authStatus.dbConnected ? (
            <div className="rounded-xl bg-[#2B0E18] border border-[#C9A25E]/40 p-5 space-y-3 text-sm">
              <div className="flex items-center gap-2 text-[#E4C993] font-semibold">
                <Database className="w-4 h-4" />
                <span>MongoDB সংযুক্ত নয়</span>
              </div>
              <p className="text-xs text-[#DFD0B7] leading-relaxed">
                AI Studio-র <strong>Settings → Secrets</strong> প্যানেলে <code className="text-[#E4C993]">MONGODB_URI</code> (এবং চাইলে <code className="text-[#E4C993]">ADMIN_USERNAME</code>, <code className="text-[#E4C993]">ADMIN_PASSWORD</code>) সেট করে সার্ভার রিস্টার্ট করুন।
              </p>
              {authStatus.dbError && (
                <p className="text-[11px] text-[#F5B0B8] bg-black/30 rounded p-2 break-words">
                  {authStatus.dbError}
                </p>
              )}
              <button
                type="button"
                onClick={checkAuthStatus}
                className="w-full py-2.5 rounded-lg bg-[#C9A25E] text-[#1A040B] text-xs font-bold cursor-pointer"
              >
                পুনরায় যাচাই করুন
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {authStatus.needsSetup && (
                <div className="rounded-lg bg-[#07291F] border border-[#C9A25E]/40 p-3.5 text-xs text-[#DCE7E2] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#E4C993] shrink-0 mt-0.5" />
                  <span>
                    প্রথমবার সেটআপ: আপনার অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড তৈরি করুন (সার্ভারে নিরাপদভাবে এনক্রিপ্ট হয়ে সংরক্ষিত হবে)।
                  </span>
                </div>
              )}

              {authStatus.needsSetup && (
                <div>
                  <label className="block text-xs text-[#E4C993] mb-1">পূর্ণ নাম</label>
                  <input
                    type="text"
                    required
                    value={setupFullName}
                    onChange={(e) => setSetupFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#140308] border border-[#C9A25E]/30 text-sm text-white focus:outline-none focus:border-[#E4C993]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-[#E4C993] mb-1">ইউজারনেম</label>
                <input
                  type="text"
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#140308] border border-[#C9A25E]/30 text-sm text-white focus:outline-none focus:border-[#E4C993]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#E4C993] mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  required
                  minLength={authStatus.needsSetup ? 6 : 1}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder={authStatus.needsSetup ? 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড' : 'পাসওয়ার্ড লিখুন'}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#140308] border border-[#C9A25E]/30 text-sm text-white focus:outline-none focus:border-[#E4C993]"
                />
              </div>

              {authError && (
                <p className="text-xs text-[#F5B0B8] bg-[#4A0E22]/50 border border-[#F5B0B8]/30 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-lg bg-[#C9A25E] hover:bg-[#DFC086] disabled:opacity-60 text-[#1A040B] font-bold text-sm transition-colors cursor-pointer"
              >
                {authBusy
                  ? 'যাচাই হচ্ছে...'
                  : authStatus.needsSetup
                    ? 'অ্যাডমিন অ্যাকাউন্ট তৈরি ও প্রবেশ করুন'
                    : 'লগইন করুন'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ───────── AUTHENTICATED ADMIN WORKSPACE ─────────
  const navItems: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard }> = [
    { key: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
    { key: 'products', label: 'পণ্যসমূহ', icon: Package },
    { key: 'categories', label: 'ক্যাটাগরি', icon: FolderTree },
    { key: 'orders', label: 'অর্ডারসমূহ', icon: ShoppingBag },
    { key: 'resellers', label: 'রিসেলার আবেদন', icon: Users },
    { key: 'company', label: 'কোম্পানি তথ্য', icon: Building2 },
    { key: 'reels', label: 'ভিডিও রিলস', icon: Video },
    { key: 'testimonials', label: 'রিভিউ', icon: MessageSquareQuote },
    ...(user.role === 'admin' ? [{ key: 'users' as TabKey, label: 'ইউজার ম্যানেজার', icon: Users }] : []),
  ];

  const activeNavLabel = navItems.find((i) => i.key === activeTab)?.label || 'অ্যাডমিন প্যানেল';

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1D1215] flex flex-col lg:flex-row">
      {/* Mobile Top Header with Hamburger Menu */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#160309] text-[#F5E6C8] border-b border-[#C9A25E]/25 px-4 py-3 flex items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/assets/enhanced/logo_crest.jpg"
            alt="Logo"
            className="w-8 h-8 rounded-full object-cover border border-[#C9A25E]/50 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold leading-tight truncate">
              {activeNavLabel}
            </p>
            <p className="text-[10px] text-[#E4C993] truncate">
              {user.username} · {user.role}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="মেনু খুলুন"
          className="w-10 h-10 rounded-lg border border-[#C9A25E]/40 bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#F3E2BE] cursor-pointer shrink-0 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]"
        />
      )}

      {/* Sidebar (Slide-over drawer on mobile, sticky left rail on desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[82vw] bg-[#160309] text-[#F5E6C8] flex flex-col border-r border-[#C9A25E]/25 shadow-2xl transform transition-transform duration-300 ease-out lg:static lg:translate-x-0 lg:w-64 lg:shadow-none lg:shrink-0 lg:sticky lg:top-0 lg:h-screen ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="p-5 border-b border-[#C9A25E]/20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/assets/enhanced/logo_crest.jpg"
              alt="Logo"
              className="w-9 h-9 rounded-full object-cover border border-[#C9A25E]/50 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-display text-base font-bold truncate">অ্যাডমিন প্যানেল</p>
              <p className="text-[11px] text-[#E4C993] truncate">
                {user.username} · {user.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="মেনু বন্ধ করুন"
            className="lg:hidden w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#F3E2BE] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex flex-col overflow-y-auto p-3 gap-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${active
                  ? 'bg-[#C9A25E] text-[#1A040B] font-semibold'
                  : 'text-[#DFD0B7] hover:bg-white/10'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#C9A25E]/20 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onBackToStore();
            }}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#C9A25E]/40 text-xs text-[#F3E2BE] hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>স্টোরে ফিরুন</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              handleLogout();
            }}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#4A0E22] hover:bg-[#69132F] text-xs text-[#FFF7E8] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-x-auto">
        {notice && (
          <div className="mb-5 px-4 py-3 rounded-xl bg-[#07291F] text-[#F3E2BE] text-sm font-medium flex items-center gap-2 shadow">
            <CheckCircle2 className="w-4 h-4 text-[#E4C993] shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold">ড্যাশবোর্ড ওভারভিউ</h1>
                <p className="text-sm text-[#6E5C4E]">MongoDB থেকে সরাসরি লাইভ পরিসংখ্যান</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={loadAllAdminData}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#DCCFB9] text-sm font-medium hover:bg-[#EFE8DC] cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
                  <span>রিফ্রেশ</span>
                </button>
                {user.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleSeedDatabase(false)}
                    disabled={busy}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#07291F] text-[#F3E2BE] text-sm font-semibold hover:bg-[#0D4232] cursor-pointer"
                  >
                    <Database className="w-4 h-4" />
                    <span>ডেমো ডেটা MongoDB-তে পুশ করুন</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {([
                {
                  label: 'মোট পণ্য',
                  value: overview.products ?? 0,
                  onClick: () => setActiveTab('products'),
                },
                {
                  label: 'মোট ক্যাটাগরি',
                  value: overview.categories ?? 0,
                  onClick: () => setActiveTab('categories'),
                },
                {
                  label: 'মোট অর্ডার',
                  value: overview.orders ?? 0,
                  onClick: () => {
                    setOrderFilter('all');
                    setActiveTab('orders');
                  },
                },
                {
                  label: 'পেন্ডিং অর্ডার',
                  value: overview.pendingOrders ?? 0,
                  onClick: () => {
                    setOrderFilter('pending');
                    setActiveTab('orders');
                  },
                },
                {
                  label: 'মোট বিক্রি',
                  value: formatBDT(overview.totalRevenue ?? 0),
                  onClick: () => {
                    setOrderFilter('all');
                    setActiveTab('orders');
                  },
                },
                {
                  label: 'রিসেলার আবেদন',
                  value: overview.resellers ?? 0,
                  onClick: () => setActiveTab('resellers'),
                },
                {
                  label: 'ভিডিও রিলস',
                  value: overview.videoReels ?? 0,
                  onClick: () => setActiveTab('reels'),
                },
                {
                  label: 'রিভিউ ও ইউজার',
                  value: `${overview.testimonials ?? 0} / ${overview.users ?? 0}`,
                  onClick: () => setActiveTab('testimonials'),
                },
              ]).map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={stat.onClick}
                  className="text-left bg-white rounded-xl p-5 border border-[#E5DAC8] hover:border-[#C9A25E] hover:shadow-md hover:-translate-y-0.5 transition-all shadow-sm cursor-pointer group"
                >
                  <p className="text-xs text-[#7D6A5B] group-hover:text-[#8F6B32] mb-1 flex items-center justify-between">
                    <span>{stat.label}</span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[#C9A25E]">→</span>
                  </p>
                  <p className="font-display text-2xl font-bold text-[#2B0712] tabular-nums">
                    {stat.value}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display text-2xl font-bold">পণ্য ব্যবস্থাপনা ({products.length})</h1>
              <button
                type="button"
                onClick={openAddProduct}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2B0712] text-[#F8EBCE] text-sm font-semibold hover:bg-[#470E20] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন পণ্য যোগ করুন</span>
              </button>
            </div>

            {/* Mobile 2-Column Card Grid */}
            <div className="md:hidden grid grid-cols-2 gap-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-[#E5DAC8] overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-square bg-[#F2ECE1] overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.nameBn}
                        className="w-full h-full object-cover object-top"
                      />
                      <span
                        className={`absolute top-1.5 right-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums shadow-xs ${p.stockCount > 0
                          ? 'bg-[#E9F5F0]/95 text-[#0A4D38]'
                          : 'bg-[#FEE2E2]/95 text-[#991B1B]'
                          }`}
                      >
                        স্টক: {p.stockCount}
                      </span>
                    </div>
                    <div className="p-2.5 space-y-1">
                      <p className="text-[10px] text-[#7D6A5B] truncate tabular-nums">
                        <span className="font-semibold text-[#2B0712]">{p.code}</span> · {p.categoryLabelBn}
                      </p>
                      <p className="font-display font-bold text-xs text-[#1D1215] leading-snug line-clamp-2 min-h-[2rem]">
                        {p.nameBn}
                      </p>
                      <p className="font-bold text-sm text-[#2B0712] tabular-nums">
                        {formatBDT(p.price)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 px-2.5 pb-2.5">
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-[#C9A25E] bg-[#FAF7F2] hover:bg-[#FAF3E6] text-[#2B0712] text-[11px] font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>এডিট</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(`/api/admin/products/${p.id}`, 'পণ্য মুছে ফেলা হয়েছে।')}
                      className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-[#F0BFC5] bg-[#FFF7F8] hover:bg-[#FDF2F3] text-[#9A1B2E] text-[11px] font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>মুছুন</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block bg-white rounded-xl border border-[#E5DAC8] overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#EFE8DC] text-[#3B2A22]">
                  <tr>
                    <th className="p-3">ছবি</th>
                    <th className="p-3">কোড</th>
                    <th className="p-3">নাম</th>
                    <th className="p-3">ক্যাটাগরি</th>
                    <th className="p-3">দাম</th>
                    <th className="p-3">স্টক</th>
                    <th className="p-3 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DA]">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F2]">
                      <td className="p-3">
                        <img
                          src={p.image}
                          alt={p.nameBn}
                          className="w-11 h-11 rounded object-cover"
                        />
                      </td>
                      <td className="p-3 tabular-nums font-medium">{p.code}</td>
                      <td className="p-3 font-medium">{p.nameBn}</td>
                      <td className="p-3">{p.categoryLabelBn}</td>
                      <td className="p-3 tabular-nums font-semibold">{formatBDT(p.price)}</td>
                      <td className="p-3 tabular-nums">{p.stockCount}</td>
                      <td className="p-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#C9A25E] text-xs cursor-pointer hover:bg-[#FAF3E6]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(`/api/admin/products/${p.id}`, 'পণ্য মুছে ফেলা হয়েছে।')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#F0BFC5] text-[#9A1B2E] text-xs cursor-pointer hover:bg-[#FDF2F3]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <h1 className="font-display text-2xl font-bold">ক্যাটাগরি ব্যবস্থাপনা</h1>
            <form
              onSubmit={handleCreateCategory}
              className="bg-white rounded-xl p-5 border border-[#E5DAC8] grid sm:grid-cols-3 gap-3"
            >
              <input
                required
                disabled={Boolean(editingCategoryId)}
                placeholder="Slug Key (e.g. kids-wear)"
                value={categoryForm.key}
                onChange={(e) => setCategoryForm({ ...categoryForm, key: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm disabled:bg-[#F3ECE1] disabled:text-[#7D6A5B]"
              />
              <input
                required
                placeholder="বাংলা নাম"
                value={categoryForm.titleBn}
                onChange={(e) => setCategoryForm({ ...categoryForm, titleBn: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <input
                required
                placeholder="English Title"
                value={categoryForm.titleEn}
                onChange={(e) => setCategoryForm({ ...categoryForm, titleEn: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <input
                placeholder="সাবটাইটেল"
                value={categoryForm.subtitleBn}
                onChange={(e) => setCategoryForm({ ...categoryForm, subtitleBn: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <ImageUploadField
                label="ক্যাটাগরি ছবি"
                value={categoryForm.image}
                onChange={(url) => setCategoryForm({ ...categoryForm, image: url })}
                token={token}
                onNotify={setNotice}
                className="sm:col-span-2"
              />
              <div className="flex flex-wrap gap-2 sm:col-span-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] text-sm font-semibold cursor-pointer transition-colors"
                >
                  {editingCategoryId ? 'আপডেট সেভ করুন' : '+ ক্যাটাগরি যোগ করুন'}
                </button>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                    className="px-4 py-2.5 rounded-lg border border-[#DCCFB9] text-[#5A483C] hover:bg-[#FAF7F2] text-sm font-medium cursor-pointer"
                  >
                    বাতিল
                  </button>
                )}
              </div>
            </form>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className={`bg-white rounded-xl overflow-hidden border transition-colors flex flex-col justify-between ${editingCategoryId === cat.id
                    ? 'border-[#C9A25E] ring-2 ring-[#C9A25E]/30'
                    : 'border-[#E5DAC8]'
                    }`}
                >
                  <div className="aspect-square sm:aspect-[4/3] bg-[#F2ECE1] overflow-hidden">
                    <img src={cat.image} alt={cat.titleBn} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2.5 sm:p-3.5 space-y-1">
                    <p className="font-display font-bold text-sm sm:text-base text-[#1D1215] leading-snug truncate">
                      {cat.titleBn}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#7D6A5B] truncate">
                      {cat.titleEn} · {cat.key}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 px-2.5 pb-2.5 sm:px-3.5 sm:pb-3.5">
                    <button
                      type="button"
                      onClick={() => openEditCategory(cat)}
                      className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-[#C9A25E] bg-[#FAF7F2] hover:bg-[#FAF3E6] text-[#2B0712] text-[11px] sm:text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>এডিট</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(`/api/admin/categories/${cat.id}`, 'ক্যাটাগরি মুছে ফেলা হয়েছে।')}
                      className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-[#F0BFC5] bg-[#FFF7F8] hover:bg-[#FDF2F3] text-[#9A1B2E] text-[11px] sm:text-xs font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>মুছুন</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="font-display text-2xl font-bold">কাস্টমার অর্ডারসমূহ ({orders.length})</h1>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all', label: 'সব' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'confirmed', label: 'Approved' },
                  { key: 'shipped', label: 'Shipped' },
                  { key: 'delivered', label: 'Delivered' },
                  { key: 'cancelled', label: 'Rejected' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setOrderFilter(f.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${orderFilter === f.key
                      ? 'bg-[#2B0712] text-[#F8EBCE] border-[#2B0712]'
                      : 'bg-white text-[#5A483C] border-[#DCCFB9] hover:border-[#C9A25E]'
                      }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {orders.length === 0 ? (
              <p className="bg-white rounded-xl p-8 border border-[#E5DAC8] text-center text-sm text-[#6E5C4E]">
                এখনো কোনো অর্ডার আসেনি।
              </p>
            ) : (
              <div className="space-y-4">
                {orders
                  .filter((o) => orderFilter === 'all' || o.status === orderFilter)
                  .map((ord) => {
                    const method = (ord.paymentMethod || 'cod').toUpperCase();
                    const payStatus = ord.paymentStatus || 'pending';
                    const updateOrder = async (patch: { status?: string; paymentStatus?: string }, msg: string) => {
                      await apiFetch(`/api/admin/orders/${ord.id}/status`, {
                        method: 'PATCH',
                        body: JSON.stringify(patch),
                      });
                      showNotice(msg);
                      loadAllAdminData();
                    };
                    return (
                      <div
                        key={ord.id}
                        className="bg-white rounded-xl p-5 border border-[#E5DAC8] space-y-3 shadow-xs"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-1.5 text-sm flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(ord)}
                                className="font-bold text-[#2B0712] hover:text-[#8F6B32] hover:underline underline-offset-2 tabular-nums cursor-pointer"
                              >
                                #{ord.orderId}
                              </button>
                              <span className="font-semibold text-[#1D1215]">
                                {ord.customerName}
                              </span>
                              <span className="text-xs text-[#6E5C4E] tabular-nums">
                                ({ord.phone})
                              </span>
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${method === 'BKASH'
                                  ? 'bg-[#FCE7F1] text-[#C81062]'
                                  : method === 'NAGAD'
                                    ? 'bg-[#FFF0E5] text-[#C75206]'
                                    : method === 'ROCKET'
                                      ? 'bg-[#F3E8FB] text-[#74267B]'
                                      : 'bg-[#E3F4EE] text-[#0A4D38]'
                                  }`}
                              >
                                {method}
                              </span>
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${payStatus === 'approved'
                                  ? 'bg-[#DCFCE7] text-[#166534]'
                                  : payStatus === 'rejected'
                                    ? 'bg-[#FEE2E2] text-[#991B1B]'
                                    : 'bg-[#FEF3C7] text-[#92400E]'
                                  }`}
                              >
                                Pay: {payStatus}
                              </span>
                            </div>

                            <p className="text-xs text-[#6E5C4E]">
                              {ord.address} · {ord.zoneLabel}
                            </p>
                            <p className="text-xs text-[#4C3A30]">
                              {(ord.items || [])
                                .map((i) => {
                                  const variant = [i.color, i.size].filter(Boolean).join(' / ');
                                  return `${i.nameBn}${variant ? ` (${variant})` : ''} ×${i.quantity}`;
                                })
                                .join(', ')}
                            </p>
                            {(ord.paymentTrxId || ord.paymentSenderPhone || ord.paymentScreenshotUrl) && (
                              <div className="mt-2 p-2.5 rounded-lg bg-[#FAF7F2] border border-[#EAE0D0] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                                {ord.paymentSenderPhone && (
                                  <span>
                                    Sender: <strong className="tabular-nums">{ord.paymentSenderPhone}</strong>
                                  </span>
                                )}
                                {ord.paymentTrxId && (
                                  <span>
                                    TrxID: <strong className="text-[#0A4D38] tabular-nums">{ord.paymentTrxId}</strong>
                                  </span>
                                )}
                                {ord.paymentScreenshotUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedOrder(ord)}
                                    className="text-[#C81062] underline underline-offset-2 font-semibold cursor-pointer"
                                  >
                                    বিস্তারিত ও স্ক্রিনশট দেখুন
                                  </button>
                                )}
                              </div>
                            )}
                            {ord.note && (
                              <p className="text-xs italic text-[#7D6A5B]">নোট: {ord.note}</p>
                            )}
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(ord)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A4D38] hover:text-[#2B0712] underline underline-offset-2 cursor-pointer"
                              >
                                সব বিস্তারিত দেখুন →
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
                            <span className="text-lg font-bold text-[#2B0712] tabular-nums">
                              {formatBDT(ord.total)}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrder(
                                    { status: 'confirmed', paymentStatus: 'approved' },
                                    'অর্ডার ও পেমেন্ট অ্যাপ্রুভ করা হয়েছে!'
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#0A4D38] hover:bg-[#0D6348] text-white text-xs font-semibold cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrder(
                                    { status: 'pending', paymentStatus: 'pending' },
                                    'অর্ডার পেন্ডিং রাখা হয়েছে।'
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] text-xs font-semibold cursor-pointer"
                              >
                                Pending
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrder(
                                    { status: 'cancelled', paymentStatus: 'rejected' },
                                    'অর্ডার রিজেক্ট করা হয়েছে।'
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#991B1B] text-xs font-semibold cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={ord.status}
                                onChange={(e) =>
                                  updateOrder({ status: e.target.value }, 'অর্ডার স্ট্যাটাস আপডেট হয়েছে!')
                                }
                                className="px-2.5 py-1 rounded-lg border border-[#DCCFB9] text-xs font-medium"
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDelete(`/api/admin/orders/${ord.id}`, 'অর্ডার ডিলিট হয়েছে।')}
                                className="p-1.5 text-[#9A1B2E] hover:bg-[#FDF2F3] rounded cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* RESELLERS */}
        {activeTab === 'resellers' && (
          <div className="space-y-5">
            <h1 className="font-display text-2xl font-bold">রিসেলার আবেদনসমূহ ({resellers.length})</h1>
            {resellers.length === 0 ? (
              <p className="bg-white rounded-xl p-8 border border-[#E5DAC8] text-center text-sm text-[#6E5C4E]">
                এখনো কোনো রিসেলার আবেদন আসেনি।
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {resellers.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white rounded-xl p-5 border border-[#E5DAC8] space-y-3"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-bold">{r.name}</p>
                        <p className="text-xs text-[#6E5C4E] tabular-nums">{r.phone} · {r.district}</p>
                        <p className="text-xs text-[#8F6B32] mt-1">{r.interest}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(`/api/admin/resellers/${r.id}`, 'আবেদন মুছে ফেলা হয়েছে।')}
                        className="p-1.5 text-[#9A1B2E] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <select
                      value={r.status}
                      onChange={async (e) => {
                        await apiFetch(`/api/admin/resellers/${r.id}/status`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: e.target.value }),
                        });
                        showNotice('স্ট্যাটাস আপডেট হয়েছে!');
                        loadAllAdminData();
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#DCCFB9] text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* COMPANY INFO */}
        {activeTab === 'company' && (
          <form onSubmit={handleSaveCompany} className="space-y-5 max-w-4xl">
            <h1 className="font-display text-2xl font-bold">কোম্পানির তথ্য ও সেটিংস</h1>
            <div className="bg-white rounded-xl p-6 border border-[#E5DAC8] grid sm:grid-cols-2 gap-4">
              {(
                [
                  ['nameBn', 'ব্র্যান্ডের নাম (বাংলা)'],
                  ['shortNameBn', 'সংক্ষিপ্ত নাম'],
                  ['nameEn', 'Brand Name (English)'],
                  ['followers', 'Followers'],
                  ['following', 'Following'],
                  ['email', 'Email'],
                  ['primaryPhone', 'মডারেটর নম্বর'],
                  ['primaryPhoneRaw', 'ফোন (ডায়াল)'],
                  ['whatsappModerator', 'WhatsApp (মডারেটর)'],
                  ['directorPhone', 'পরিচালক নম্বর'],
                  ['whatsappDirector', 'WhatsApp (পরিচালক)'],
                  ['locationBn', 'ঠিকানা (বাংলা)'],
                  ['locationEn', 'Address (English)'],
                  ['messengerName', 'Messenger Page'],
                  ['sloganLine1', 'স্লোগান লাইন ১'],
                  ['sloganLine2', 'স্লোগান লাইন ২'],
                  ['freeDeliveryThreshold', 'ফ্রি ডেলিভারি সীমা (৳)'],
                ] as Array<[keyof CompanyInfo, string]>
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs text-[#7D6A5B] mb-1">{label}</label>
                  <input
                    type="text"
                    value={String(companyForm[field] ?? '')}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, [field]: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
                  />
                </div>
              ))}

              {/* Dedicated bKash / Nagad / Rocket Payment Numbers Manager */}
              <div className="sm:col-span-2 rounded-xl bg-[#FAF7F2] border border-[#C9A25E]/40 p-4 sm:p-5 space-y-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[#2B0712]">
                    পেমেন্ট নম্বর (bKash / Nagad / Rocket)
                  </h2>
                  <p className="text-xs text-[#6E5C4E]">
                    চেকআউট পেজে এই নম্বরগুলো দেখাবে। কোনো নম্বর ডিলিট/খালি করে সেভ করলে সেই পেমেন্ট মাধ্যমটি চেকআউট থেকে হাইড হয়ে যাবে।
                  </p>
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'bkashNumber' as const, label: 'bKash নম্বর', color: 'text-[#C81062]' },
                      { key: 'nagadNumber' as const, label: 'Nagad নম্বর', color: 'text-[#C75206]' },
                      { key: 'rocketNumber' as const, label: 'Rocket নম্বর', color: 'text-[#74267B]' },
                    ]
                  ).map((item) => (
                    <div key={item.key} className="space-y-1">
                      <label className={`block text-xs font-bold ${item.color}`}>
                        {item.label}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          placeholder="01XXXXXXXXX"
                          value={String(companyForm[item.key] ?? '')}
                          onChange={(e) =>
                            setCompanyForm({ ...companyForm, [item.key]: e.target.value })
                          }
                          className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white border border-[#DCCFB9] text-sm tabular-nums"
                        />
                        <button
                          type="button"
                          title={`${item.label} মুছুন`}
                          aria-label={`${item.label} মুছুন`}
                          onClick={() => setCompanyForm({ ...companyForm, [item.key]: '' })}
                          className="p-2 rounded-lg border border-[#F0BFC5] bg-white hover:bg-[#FDF2F3] text-[#9A1B2E] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(
                [
                  ['logoFull', 'Full Logo (ছবি আপলোড বা URL)'],
                  ['logoCrest', 'Crest Logo (ছবি আপলোড বা URL)'],
                  ['resellerPoster', 'রিসেলার পোস্টার (রিসেলার সেকশন)'],
                  ['categoryBanner', 'ক্যাটাগরি ব্যানার'],
                  ['ownerLawnPhoto', 'ওনার পাকিস্তানি লন ছবি'],
                  ['ownerNewStock', 'ওনার নতুন স্টক ছবি'],
                  ['ownerParcels', 'ওনার পার্সেল ছবি'],
                  ['customerReviewPhoto', 'কাস্টমার রিভিউ ছবি'],
                ] as Array<[keyof CompanyInfo, string]>
              ).map(([field, label]) => (
                <ImageUploadField
                  key={field}
                  label={label}
                  value={String(companyForm[field] ?? '')}
                  onChange={(url) => setCompanyForm({ ...companyForm, [field]: url })}
                  token={token}
                  onNotify={setNotice}
                  className="sm:col-span-2"
                />
              ))}
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-[#07291F] text-[#F3E2BE] font-semibold text-sm cursor-pointer"
            >
              কোম্পানির তথ্য সেভ করুন
            </button>
          </form>
        )}

        {/* VIDEO REELS */}
        {activeTab === 'reels' && (
          <div className="space-y-6">
            <h1 className="font-display text-2xl font-bold">ভিডিও রিলস ম্যানেজার</h1>
            <form
              onSubmit={handleCreateReel}
              className="bg-white rounded-xl p-5 border border-[#E5DAC8] grid sm:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="রিল টাইটেল"
                value={reelForm.title}
                onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <input
                placeholder="ট্যাগ (যেমন: শোরুম লাইভ রিল)"
                value={reelForm.tag}
                onChange={(e) => setReelForm({ ...reelForm, tag: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <ImageUploadField
                label="রিল কভার ছবি"
                value={reelForm.image}
                onChange={(url) => setReelForm({ ...reelForm, image: url })}
                token={token}
                onNotify={setNotice}
                className="sm:col-span-2"
              />
              <VideoUploadField
                label="ভিডিও ফাইল আপলোড করুন (ঐচ্ছিক — MP4/WEBM/MOV, সর্বোচ্চ ২৫ MB)"
                value={reelForm.videoUrl}
                onChange={(url) => setReelForm({ ...reelForm, videoUrl: url })}
                token={token}
                onNotify={setNotice}
                className="sm:col-span-2"
              />
              <input
                placeholder="সময়কাল (যেমন: ০:৪৫)"
                value={reelForm.duration}
                onChange={(e) => setReelForm({ ...reelForm, duration: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <input
                placeholder="সংক্ষিপ্ত ক্যাপশন"
                value={reelForm.caption}
                onChange={(e) => setReelForm({ ...reelForm, caption: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm sm:col-span-2"
              />
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#2B0712] hover:bg-[#470E20] text-[#F8EBCE] text-sm font-semibold cursor-pointer transition-colors"
                >
                  {editingReelId ? 'আপডেট সেভ করুন' : '+ ভিডিও রিল যোগ করুন'}
                </button>
                {editingReelId && (
                  <button
                    type="button"
                    onClick={resetReelForm}
                    className="px-4 py-2.5 rounded-lg border border-[#DCCFB9] text-[#5A483C] hover:bg-[#FAF7F2] text-sm font-medium cursor-pointer"
                  >
                    বাতিল
                  </button>
                )}
              </div>
            </form>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {reels.map((reel) => (
                <div
                  key={reel.id}
                  className={`bg-white rounded-xl overflow-hidden border transition-colors ${editingReelId === reel.id
                    ? 'border-[#C9A25E] ring-2 ring-[#C9A25E]/30'
                    : 'border-[#E5DAC8]'
                    }`}
                >
                  <div className="relative">
                    {reel.videoUrl ? (
                      <video src={reel.videoUrl} poster={reel.image} className="w-full h-36 object-cover bg-black" controls />
                    ) : (
                      <img src={reel.image} alt={reel.title} className="w-full h-36 object-cover" />
                    )}
                    {reel.videoUrl && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0A4D38] text-white text-[10px] font-bold">
                        VIDEO
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-[11px] text-[#8F6B32]">{reel.tag} · {reel.duration}</p>
                    <p className="font-semibold text-sm line-clamp-2">{reel.title}</p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openEditReel(reel)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A4D38] hover:underline cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> এডিট
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(`/api/admin/video-reels/${reel.id}`, 'রিল মুছে ফেলা হয়েছে।')}
                        className="inline-flex items-center gap-1 text-xs text-[#9A1B2E] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> মুছুন
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TESTIMONIALS */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6">
            <h1 className="font-display text-2xl font-bold">ক্রেতা রিভিউ ম্যানেজার</h1>
            <form
              onSubmit={handleCreateReview}
              className="bg-white rounded-xl p-5 border border-[#E5DAC8] grid sm:grid-cols-2 gap-3"
            >
              <input
                required
                placeholder="ক্রেতার নাম"
                value={reviewForm.name}
                onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <input
                placeholder="এলাকা / শহর"
                value={reviewForm.location}
                onChange={(e) => setReviewForm({ ...reviewForm, location: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
              />
              <input
                placeholder="পণ্য"
                value={reviewForm.product}
                onChange={(e) => setReviewForm({ ...reviewForm, product: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm sm:col-span-2"
              />
              <textarea
                required
                rows={2}
                placeholder="রিভিউ মন্তব্য..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm sm:col-span-2"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#2B0712] text-[#F8EBCE] text-sm font-semibold cursor-pointer"
              >
                + রিভিউ যোগ করুন
              </button>
            </form>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {testimonials.map((t) => (
                <div key={t.id} className="bg-white rounded-xl p-4 border border-[#E5DAC8]">
                  <p className="text-sm mb-2">“{t.comment}”</p>
                  <p className="text-xs font-bold">{t.name} · {t.location}</p>
                  <button
                    type="button"
                    onClick={() => handleDelete(`/api/admin/testimonials/${t.id}`, 'রিভিউ মুছে ফেলা হয়েছে।')}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-[#9A1B2E] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> মুছুন
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USERS (All Customers + Admin/Staff) */}
        {activeTab === 'users' && user.role === 'admin' && (
          <div className="space-y-8">
            {/* Section 1: Registered Website Customers */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold">
                    সকল কাস্টমার ও ইউজার ({customers.length + users.length})
                  </h1>
                  <p className="text-xs text-[#6E5C4E]">
                    রেজিস্টার্ড কাস্টমার: {customers.length} জন · অ্যাডমিন/স্টাফ: {users.length} জন
                  </p>
                </div>
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="নাম, ফোন বা ইমেইল দিয়ে খুঁজুন..."
                  className="px-3.5 py-2 rounded-lg bg-white border border-[#DCCFB9] text-sm w-full sm:w-64 focus:outline-none focus:border-[#C9A25E]"
                />
              </div>

              <h2 className="font-display text-lg font-bold text-[#2B0712]">
                রেজিস্টার্ড কাস্টমারসমূহ ({customers.length})
              </h2>

              {customers.length === 0 ? (
                <p className="bg-white rounded-xl p-6 border border-[#E5DAC8] text-center text-sm text-[#6E5C4E]">
                  এখনো কোনো কাস্টমার রেজিস্টার করেননি।
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {customers
                    .filter((c) => {
                      const q = customerSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        (c.fullName || '').toLowerCase().includes(q) ||
                        (c.phone || '').toLowerCase().includes(q) ||
                        (c.email || '').toLowerCase().includes(q) ||
                        (c.address || '').toLowerCase().includes(q)
                      );
                    })
                    .map((c) => (
                      <div
                        key={c.id}
                        className="bg-white rounded-xl p-4 border border-[#E5DAC8] shadow-xs flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          {c.photoUrl ? (
                            <img
                              src={c.photoUrl}
                              alt={c.fullName}
                              className="w-12 h-12 rounded-full object-cover border border-[#C9A25E]/60 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-[#2B0712] text-[#F3E2BE] font-display font-bold text-base flex items-center justify-center shrink-0">
                              {(c.fullName || 'C').trim().charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="flex-1 min-w-0 text-xs space-y-0.5">
                            <p className="font-display font-bold text-sm text-[#1D1215] truncate">
                              {c.fullName}
                            </p>
                            <p className="text-[#0A4D38] font-semibold tabular-nums">
                              <a href={`tel:${c.phone}`} className="hover:underline">
                                {c.phone}
                              </a>
                            </p>
                            {c.email && (
                              <p className="text-[#6E5C4E] truncate">{c.email}</p>
                            )}
                            <p className="text-[#5A483C] line-clamp-2 pt-0.5">{c.address}</p>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-[#F0E8DA] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7D6A5B]">
                          <select
                            value={c.role || 'customer'}
                            aria-label={`${c.fullName} role`}
                            onChange={async (e) => {
                              try {
                                await apiFetch(`/api/admin/customers/${c.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ role: e.target.value }),
                                });
                                showNotice(
                                  `${c.fullName}-এর রোল আপডেট হয়েছে (${e.target.value})!`
                                );
                                loadAllAdminData();
                              } catch (err) {
                                showNotice(
                                  err instanceof Error ? err.message : 'Role update failed'
                                );
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg border border-[#DCCFB9] bg-[#FAF7F2] text-[#2B0712] text-xs font-semibold cursor-pointer"
                          >
                            <option value="customer">Customer</option>
                            <option value="admin">Admin</option>
                            <option value="moderator">Moderator</option>
                            <option value="editor">Editor</option>
                          </select>

                          <div className="flex items-center gap-3">
                            <span>
                              {c.createdAt
                                ? `যুক্ত: ${new Date(c.createdAt).toLocaleDateString('bn-BD')}`
                                : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  `/api/admin/customers/${c.id}`,
                                  'কাস্টমার অ্যাকাউন্ট মুছে ফেলা হয়েছে।'
                                )
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A1B2E] hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>মুছুন</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Section 2: Admin & Staff Users */}
            <div className="space-y-4 pt-6 border-t border-[#E5DAC8]">
              <h2 className="font-display text-lg font-bold text-[#2B0712]">
                অ্যাডমিন ও স্টাফ ম্যানেজার ({users.length})
              </h2>
              <form
                onSubmit={handleCreateUser}
                className="bg-white rounded-xl p-5 border border-[#E5DAC8] grid sm:grid-cols-3 gap-3"
              >
                <input
                  required
                  placeholder="Username"
                  value={userForm.username}
                  onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
                />
                <input
                  required
                  placeholder="Full Name"
                  value={userForm.fullName}
                  onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
                />
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
                >
                  <option value="admin">Admin</option>
                  <option value="moderator">Moderator</option>
                  <option value="editor">Editor</option>
                </select>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 chars)"
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2B0712] text-[#F8EBCE] text-sm font-semibold cursor-pointer"
                >
                  + নতুন স্টাফ যোগ করুন
                </button>
              </form>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="bg-white rounded-xl p-4 border border-[#E5DAC8] shadow-xs space-y-3"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{u.fullName}</p>
                        <p className="text-xs text-[#7D6A5B] truncate">@{u.username}</p>
                        {u.email && <p className="text-[11px] text-[#8E7D6C] truncate">{u.email}</p>}
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${u.active
                          ? 'bg-[#DCFCE7] text-[#166534]'
                          : 'bg-[#FEE2E2] text-[#991B1B]'
                          }`}
                      >
                        {u.active ? 'Active' : 'Disabled'}
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-[#F0E8DA] flex items-center justify-between gap-2">
                      <select
                        value={u.role}
                        aria-label={`${u.username} role`}
                        onChange={async (e) => {
                          try {
                            await apiFetch(`/api/admin/users/${u.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ role: e.target.value }),
                            });
                            showNotice(`${u.fullName}-এর রোল আপডেট হয়েছে (${e.target.value})!`);
                            loadAllAdminData();
                          } catch (err) {
                            showNotice(err instanceof Error ? err.message : 'Role update failed');
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-[#DCCFB9] bg-[#FAF7F2] text-xs font-semibold cursor-pointer"
                      >
                        <option value="admin">Admin</option>
                        <option value="moderator">Moderator</option>
                        <option value="editor">Editor</option>
                      </select>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await apiFetch(`/api/admin/users/${u.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ active: !u.active }),
                              });
                              showNotice(u.active ? 'ইউজার নিষ্ক্রিয় করা হয়েছে।' : 'ইউজার সক্রিয় করা হয়েছে।');
                              loadAllAdminData();
                            } catch (err) {
                              showNotice(err instanceof Error ? err.message : 'Status update failed');
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-[#DCCFB9] hover:bg-[#FAF7F2] text-[11px] font-semibold cursor-pointer"
                        >
                          {u.active ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(`/api/admin/users/${u.id}`, 'ইউজার মুছে ফেলা হয়েছে।')}
                          className="p-1.5 text-[#9A1B2E] hover:bg-[#FDF2F3] rounded cursor-pointer shrink-0"
                          aria-label="ইউজার মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Complete Order Details Modal */}
      {selectedOrder && (() => {
        const method = (selectedOrder.paymentMethod || 'cod').toUpperCase();
        const payStatus = selectedOrder.paymentStatus || 'pending';
        const itemsSubtotal =
          selectedOrder.subtotal ??
          (selectedOrder.items || []).reduce((s, i) => s + i.price * i.quantity, 0);
        const delivery =
          selectedOrder.deliveryCharge ?? Math.max(0, selectedOrder.total - itemsSubtotal);
        const handleModalUpdate = async (
          patch: { status?: string; paymentStatus?: string },
          msg: string
        ) => {
          const updated = await apiFetch(`/api/admin/orders/${selectedOrder.id}/status`, {
            method: 'PATCH',
            body: JSON.stringify(patch),
          });
          if (updated) {
            setSelectedOrder(updated);
          }
          showNotice(msg);
          loadAllAdminData();
        };
        return (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E5DAC8]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 z-10 bg-[#160309] text-[#F8EBCE] px-5 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold tabular-nums">
                      অর্ডার #{selectedOrder.orderId}
                    </h3>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${method === 'BKASH'
                        ? 'bg-[#E2136E] text-white'
                        : method === 'NAGAD'
                          ? 'bg-[#EC6408] text-white'
                          : method === 'ROCKET'
                            ? 'bg-[#8C3494] text-white'
                            : 'bg-[#0A4D38] text-white'
                        }`}
                    >
                      {method}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${payStatus === 'approved'
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : payStatus === 'rejected'
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                    >
                      Pay: {payStatus}
                    </span>
                  </div>
                  {selectedOrder.createdAt && (
                    <p className="text-[11px] text-[#E4C993] mt-0.5">
                      {new Date(selectedOrder.createdAt).toLocaleString('bn-BD')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-5 text-sm">
                {/* Customer Info */}
                <div className="rounded-xl bg-[#FAF7F2] border border-[#EAE0D0] p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#8F6B32] mb-1">কাস্টমারের তথ্য</p>
                  <p>
                    <span className="text-[#6E5C4E]">নাম:</span>{' '}
                    <strong className="text-[#1D1215]">{selectedOrder.customerName}</strong>
                  </p>
                  <p>
                    <span className="text-[#6E5C4E]">ফোন:</span>{' '}
                    <a
                      href={`tel:${selectedOrder.phone}`}
                      className="font-semibold text-[#0A4D38] underline underline-offset-2 tabular-nums"
                    >
                      {selectedOrder.phone}
                    </a>
                  </p>
                  <p>
                    <span className="text-[#6E5C4E]">ঠিকানা:</span> {selectedOrder.address}
                    {selectedOrder.district ? `, ${selectedOrder.district}` : ''}
                  </p>
                  <p>
                    <span className="text-[#6E5C4E]">ডেলিভারি এলাকা:</span> {selectedOrder.zoneLabel}
                  </p>
                  {selectedOrder.note && (
                    <p>
                      <span className="text-[#6E5C4E]">নোট:</span>{' '}
                      <span className="italic text-[#4C3A30]">{selectedOrder.note}</span>
                    </p>
                  )}
                </div>

                {/* Ordered Items */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#8F6B32]">অর্ডারকৃত পণ্যসমূহ</p>
                  <div className="divide-y divide-[#EFE8DC] rounded-xl border border-[#E5DAC8] overflow-hidden">
                    {(selectedOrder.items || []).map((item, idx) => (
                      <div key={idx} className="p-3 flex items-center gap-3 bg-white">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.nameBn}
                            className="w-12 h-12 rounded-lg object-cover border border-[#E5DAC8] shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[#1D1215] truncate">{item.nameBn}</p>
                          <p className="text-xs text-[#6E5C4E]">
                            {[item.code, item.color, item.size].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <div className="text-right shrink-0 text-xs">
                          <p className="text-[#6E5C4E] tabular-nums">
                            {formatBDT(item.price)} × {item.quantity}
                          </p>
                          <p className="font-bold text-[#2B0712] tabular-nums text-sm">
                            {formatBDT(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="rounded-xl bg-[#FAF7F2] border border-[#EAE0D0] p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5A483C]">
                    <span>উপমোট</span>
                    <span className="tabular-nums font-medium">{formatBDT(itemsSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5A483C]">
                    <span>ডেলিভারি চার্জ</span>
                    <span className="tabular-nums font-medium">
                      {delivery === 0 ? 'ফ্রি' : formatBDT(delivery)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#2B0712] pt-2 border-t border-[#E5DAC8]">
                    <span>সর্বমোট</span>
                    <span className="tabular-nums">{formatBDT(selectedOrder.total)}</span>
                  </div>
                </div>

                {/* Payment Details & Screenshot */}
                <div className="rounded-xl border border-[#E5DAC8] p-4 space-y-3 bg-white">
                  <p className="text-xs font-bold text-[#8F6B32]">পেমেন্ট তথ্য ও প্রমাণ</p>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    <p>
                      <span className="text-[#6E5C4E]">মাধ্যম:</span> <strong>{method}</strong>
                    </p>
                    <p>
                      <span className="text-[#6E5C4E]">পেমেন্ট স্ট্যাটাস:</span>{' '}
                      <strong className="uppercase">{payStatus}</strong>
                    </p>
                    {selectedOrder.paymentSenderPhone && (
                      <p>
                        <span className="text-[#6E5C4E]">Sender নম্বর:</span>{' '}
                        <strong className="tabular-nums">{selectedOrder.paymentSenderPhone}</strong>
                      </p>
                    )}
                    {selectedOrder.paymentTrxId && (
                      <p>
                        <span className="text-[#6E5C4E]">Transaction ID:</span>{' '}
                        <strong className="text-[#0A4D38] tabular-nums">
                          {selectedOrder.paymentTrxId}
                        </strong>
                      </p>
                    )}
                  </div>
                  {selectedOrder.paymentScreenshotUrl ? (
                    <div className="pt-2">
                      <p className="text-xs text-[#6E5C4E] mb-1.5">পেমেন্ট স্ক্রিনশট:</p>
                      <img
                        src={selectedOrder.paymentScreenshotUrl}
                        alt="পেমেন্ট স্ক্রিনশট"
                        onClick={() => setProofPreviewUrl(selectedOrder.paymentScreenshotUrl || null)}
                        className="w-full max-h-80 object-contain rounded-xl border border-[#DCCFB9] bg-[#FAF7F2] cursor-zoom-in"
                      />
                    </div>
                  ) : method !== 'COD' ? (
                    <p className="text-xs text-[#7D6A5B] italic">
                      কোনো স্ক্রিনশট আপলোড করা হয়নি।
                    </p>
                  ) : null}
                </div>

                {/* Quick Approve / Pending / Reject Actions */}
                <div className="pt-2 border-t border-[#E5DAC8] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleModalUpdate(
                          { status: 'confirmed', paymentStatus: 'approved' },
                          'অর্ডার ও পেমেন্ট অ্যাপ্রুভ করা হয়েছে!'
                        )
                      }
                      className="px-4 py-2 rounded-lg bg-[#0A4D38] hover:bg-[#0D6348] text-white text-xs font-semibold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleModalUpdate(
                          { status: 'pending', paymentStatus: 'pending' },
                          'অর্ডার পেন্ডিং রাখা হয়েছে।'
                        )
                      }
                      className="px-4 py-2 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] text-xs font-semibold cursor-pointer"
                    >
                      Pending
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleModalUpdate(
                          { status: 'cancelled', paymentStatus: 'rejected' },
                          'অর্ডার রিজেক্ট করা হয়েছে।'
                        )
                      }
                      className="px-4 py-2 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#991B1B] text-xs font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedOrder.status}
                      onChange={(e) =>
                        handleModalUpdate(
                          { status: e.target.value },
                          'অর্ডার স্ট্যাটাস আপডেট হয়েছে!'
                        )
                      }
                      className="px-3 py-2 rounded-lg border border-[#DCCFB9] text-xs font-medium"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        await handleDelete(
                          `/api/admin/orders/${selectedOrder.id}`,
                          'অর্ডার ডিলিট হয়েছে।'
                        );
                        setSelectedOrder(null);
                      }}
                      className="p-2 text-[#9A1B2E] hover:bg-[#FDF2F3] rounded-lg cursor-pointer"
                      aria-label="অর্ডার ডিলিট করুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Payment Screenshot Lightbox */}
      {proofPreviewUrl && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80"
          onClick={() => setProofPreviewUrl(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5DAC8]">
              <h3 className="font-semibold text-sm text-[#1D1215]">পেমেন্ট স্ক্রিনশট</h3>
              <button
                type="button"
                onClick={() => setProofPreviewUrl(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={proofPreviewUrl}
              alt="পেমেন্ট স্ক্রিনশট"
              className="w-full max-h-[75vh] object-contain bg-[#FAF7F2]"
            />
          </div>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="font-display text-xl font-bold">
                {editingProductId ? 'পণ্য আপডেট করুন' : 'নতুন পণ্য যোগ করুন'}
              </h2>
              <button type="button" onClick={() => setProductModalOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="grid sm:grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="কোড (TF-1050)"
                value={productForm.code}
                onChange={(e) => setProductForm({ ...productForm, code: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9]"
              />
              <select
                value={productForm.category}
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9]"
              >
                {categories.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.titleBn}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="পণ্যের বাংলা নাম"
                value={productForm.nameBn}
                onChange={(e) => setProductForm({ ...productForm, nameBn: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] sm:col-span-2"
              />
              <input
                required
                type="number"
                placeholder="দাম (৳)"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9]"
              />
              <input
                type="number"
                placeholder="পূর্বের দাম (ঐচ্ছিক)"
                value={productForm.originalPrice}
                onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9]"
              />
              <input
                placeholder="স্টক সংখ্যা"
                type="number"
                value={productForm.stockCount}
                onChange={(e) => setProductForm({ ...productForm, stockCount: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9]"
              />
              <input
                placeholder="ট্যাগ (যেমন: বেস্টসেলার)"
                value={productForm.tag}
                onChange={(e) => setProductForm({ ...productForm, tag: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9]"
              />
              <ImageUploadField
                label="পণ্যের ছবি (আপলোড করুন বা URL দিন)"
                value={productForm.image}
                onChange={(url) => setProductForm({ ...productForm, image: url })}
                token={token}
                onNotify={setNotice}
                className="sm:col-span-2"
              />
              <input
                placeholder="কাপড়ের বিবরণ"
                value={productForm.fabricBn}
                onChange={(e) => setProductForm({ ...productForm, fabricBn: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] sm:col-span-2"
              />
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#7D6A5B] mb-1">
                  সাইজ ভ্যারিয়েন্ট (কমা দিয়ে লিখুন)
                </label>
                <input
                  placeholder="যেমন: আনস্টিচড (ফ্রি সাইজ), M, L, XL"
                  value={productForm.sizes}
                  onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCCFB9]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#7D6A5B] mb-1">
                  রঙের ভ্যারিয়েন্ট (কমা দিয়ে লিখুন — ঐচ্ছিক)
                </label>
                <input
                  placeholder="যেমন: লাল, নীল, গোলাপি, কালো, মেরুন"
                  value={productForm.colors}
                  onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCCFB9]"
                />
              </div>
              <textarea
                rows={3}
                placeholder="পণ্যের বিস্তারিত বিবরণ"
                value={productForm.descriptionBn}
                onChange={(e) => setProductForm({ ...productForm, descriptionBn: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#DCCFB9] sm:col-span-2"
              />
              <label className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={productForm.featured}
                  onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                />
                <span>ফিচার্ড পণ্য হিসেবে দেখান</span>
              </label>
              <button
                type="submit"
                className="sm:col-span-2 py-2.5 rounded-lg bg-[#2B0712] text-[#F8EBCE] font-semibold cursor-pointer"
              >
                {editingProductId ? 'আপডেট সেভ করুন' : 'পণ্য যুক্ত করুন'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
