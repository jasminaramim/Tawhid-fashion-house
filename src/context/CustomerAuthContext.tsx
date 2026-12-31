import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export interface CustomerProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  photoUrl: string;
}

interface RegisterPayload {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  photoUrl?: string;
  password: string;
}

interface UpdateProfilePayload {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  photoUrl?: string;
}

interface CustomerAuthContextValue {
  customer: CustomerProfile | null;
  token: string | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  logout: () => void;
}

const TOKEN_KEY = 'tawhid_customer_token_v1';
const PROFILE_KEY = 'tawhid_customer_profile_v1';

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [customer, setCustomer] = useState<CustomerProfile | null>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      return raw ? (JSON.parse(raw) as CustomerProfile) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const persist = (nextToken: string | null, nextCustomer: CustomerProfile | null) => {
    setToken(nextToken);
    setCustomer(nextCustomer);
    try {
      if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
      else localStorage.removeItem(TOKEN_KEY);
      if (nextCustomer) localStorage.setItem(PROFILE_KEY, JSON.stringify(nextCustomer));
      else localStorage.removeItem(PROFILE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetch('/api/customers/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          persist(null, null);
          return;
        }
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.customer) {
            setCustomer(data.customer);
            try {
              localStorage.setItem(PROFILE_KEY, JSON.stringify(data.customer));
            } catch {
              // ignore
            }
          }
        }
      })
      .catch(() => {
        // ignore transient network errors
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (identifier: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/customers/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'লগইন করা যায়নি।');
      persist(data.token, data.customer);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setLoading(true);
    try {
      const res = await fetch('/api/customers/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'অ্যাকাউন্ট তৈরি করা যায়নি।');
      persist(data.token, data.customer);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload) => {
      if (!token) throw new Error('লগইন করা প্রয়োজন।');
      setLoading(true);
      try {
        const res = await fetch('/api/customers/me', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'প্রোফাইল আপডেট করা যায়নি।');
        persist(token, data.customer);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  const logout = useCallback(() => {
    persist(null, null);
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{ customer, token, loading, login, register, updateProfile, logout }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth(): CustomerAuthContextValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error('useCustomerAuth must be used inside CustomerAuthProvider');
  return ctx;
}
