import type {
  AdminStatePayload,
  BusinessSettings,
  DesignSettings,
  GalleryMediaItem,
  MediaLibraryItem,
  MenuProduct,
  OfferBannerData,
  OrderRecord,
  OrderStatus,
  PageContent,
  PageKey,
  PublicSitePayload,
  ReviewRecord,
  SeoPageConfig,
} from '../types/cms';

// Auth token is stored strictly in JS memory (never localStorage/sessionStorage).
let memoryToken: string | null = null;

export function setAdminToken(token: string | null) {
  memoryToken = token;
}

export function getAdminToken(): string | null {
  return memoryToken;
}

async function request<T>(url: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (auth && memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const cmsApi = {
  // Public
  fetchPublicSite: () => request<PublicSitePayload>('/api/public/site'),

  submitOrder: (payload: {
    customerName: string;
    customerPhone: string;
    orderType: 'Takeaway / Pickup' | 'Local Delivery';
    addressNote: string;
    specialNote: string;
    items: { productId: string; quantity: number }[];
    channel: 'website' | 'whatsapp';
  }) =>
    request<{ order: OrderRecord }>('/api/public/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitEnquiry: (payload: {
    name: string;
    mobile: string;
    email: string;
    message: string;
  }) =>
    request<{ enquiry: { id: string } }>('/api/public/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  getAuthStatus: () =>
    request<{ setupRequired: boolean; configuredViaEnv: boolean; ownerEmailHint: string }>(
      '/api/admin/auth/status'
    ),

  setupAdmin: (payload: { email: string; displayName: string; password: string }) =>
    request<{
      token: string;
      user: { email: string; displayName: string; role: 'super_admin' };
    }>('/api/admin/auth/setup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginAdmin: (payload: { email: string; password: string; rememberMe: boolean }) =>
    request<{
      token: string;
      user: { email: string; displayName: string; role: 'super_admin' };
    }>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logoutAdmin: async () => {
    try {
      await request('/api/admin/auth/logout', { method: 'POST' }, true);
    } finally {
      memoryToken = null;
    }
  },

  fetchAdminState: () => request<AdminStatePayload>('/api/admin/state', {}, true),

  // Pages
  savePageDraft: (pageKey: PageKey, page: PageContent) =>
    request<{ page: PageContent }>(
      `/api/admin/pages/${pageKey}/draft`,
      { method: 'PUT', body: JSON.stringify({ page }) },
      true
    ),

  publishPage: (pageKey: PageKey) =>
    request<{ page: PageContent }>(`/api/admin/pages/${pageKey}/publish`, { method: 'POST' }, true),

  discardPageDraft: (pageKey: PageKey) =>
    request<{ page: PageContent }>(`/api/admin/pages/${pageKey}/discard`, { method: 'POST' }, true),

  // Offer
  saveOffer: (offer: OfferBannerData) =>
    request<{ offer: OfferBannerData }>(
      '/api/admin/offer',
      { method: 'PUT', body: JSON.stringify(offer) },
      true
    ),

  // Menu
  createProduct: (product: Partial<MenuProduct>) =>
    request<{ product: MenuProduct }>(
      '/api/admin/menu',
      { method: 'POST', body: JSON.stringify(product) },
      true
    ),

  updateProduct: (id: string, product: Partial<MenuProduct>) =>
    request<{ product: MenuProduct }>(
      `/api/admin/menu/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(product) },
      true
    ),

  deleteProduct: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/menu/${encodeURIComponent(id)}`, { method: 'DELETE' }, true),

  // Gallery
  createGalleryItem: (item: Partial<GalleryMediaItem>) =>
    request<{ item: GalleryMediaItem }>(
      '/api/admin/gallery',
      { method: 'POST', body: JSON.stringify(item) },
      true
    ),

  updateGalleryItem: (id: string, item: Partial<GalleryMediaItem>) =>
    request<{ item: GalleryMediaItem }>(
      `/api/admin/gallery/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(item) },
      true
    ),

  deleteGalleryItem: (id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/gallery/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  // Media Library
  uploadMedia: (payload: {
    dataUrl: string;
    originalName: string;
    folder: MediaLibraryItem['folder'];
  }) =>
    request<{ item: MediaLibraryItem }>(
      '/api/admin/media',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),

  updateMedia: (id: string, payload: { originalName: string; folder: MediaLibraryItem['folder'] }) =>
    request<{ item: MediaLibraryItem }>(
      `/api/admin/media/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),

  deleteMedia: (id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/media/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  // Design
  saveDesignDraft: (design: DesignSettings) =>
    request<{ design: DesignSettings }>(
      '/api/admin/design/draft',
      { method: 'PUT', body: JSON.stringify(design) },
      true
    ),

  publishDesign: () =>
    request<{ design: DesignSettings }>('/api/admin/design/publish', { method: 'POST' }, true),

  // Orders
  updateOrderStatus: (id: string, status: OrderStatus) =>
    request<{ order: OrderRecord }>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify({ status }) },
      true
    ),

  // Enquiries
  updateEnquiryStatus: (id: string, status: 'new' | 'read' | 'resolved') =>
    request<{ enquiry: { id: string } }>(
      `/api/admin/enquiries/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify({ status }) },
      true
    ),

  deleteEnquiry: (id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/enquiries/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  // Reviews
  createReview: (review: Partial<ReviewRecord>) =>
    request<{ review: ReviewRecord }>(
      '/api/admin/reviews',
      { method: 'POST', body: JSON.stringify(review) },
      true
    ),

  updateReview: (id: string, review: Partial<ReviewRecord>) =>
    request<{ review: ReviewRecord }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(review) },
      true
    ),

  deleteReview: (id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  // Settings & SEO
  saveSettings: (settings: BusinessSettings) =>
    request<{ settings: BusinessSettings }>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(settings) },
      true
    ),

  saveSeo: (seo: Record<PageKey, SeoPageConfig>) =>
    request<{ seo: Record<PageKey, SeoPageConfig> }>(
      '/api/admin/seo',
      { method: 'PUT', body: JSON.stringify({ seo }) },
      true
    ),
};

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}
