export type AppRoute = '/' | '/about' | '/menu' | '/gallery' | '/admin' | '/admin/login';

export type PageKey = 'home' | 'about' | 'menu' | 'gallery';

export type MenuCategory =
  | 'Steamed Momos'
  | 'Fried Momos'
  | 'Veg Momos'
  | 'Paneer Momos'
  | 'Kurkure Momos'
  | 'Special Momos'
  | 'Chinese Snacks'
  | 'Combos & Special Platters';

export type StockStatus = 'available' | 'unavailable' | 'out_of_stock';

export type GalleryCategory =
  | 'Steamed Momos'
  | 'Fried Momos'
  | 'Special Momos'
  | 'Food Platters'
  | 'Chutneys'
  | 'Food Preparation';

export type OrderStatus =
  | 'new'
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'completed'
  | 'cancelled';

export interface CmsSection {
  id: string;
  key: string;
  title: string;
  hindiTitle?: string;
  subtitle?: string;
  body?: string;
  imageUrl?: string;
  buttonText?: string;
  buttonLink?: string;
  visible: boolean;
  order: number;
  isCustom?: boolean;
}

export interface PageContent {
  key: PageKey;
  label: string;
  path: '/' | '/about' | '/menu' | '/gallery';
  bannerImageUrl: string;
  mainHeading: string;
  hindiHeading: string;
  englishHeading: string;
  subheading: string;
  description: string;
  tagline: string;
  ctaPrimaryText: string;
  ctaPrimaryLink: string;
  ctaSecondaryText: string;
  ctaSecondaryLink: string;
  sections: CmsSection[];
  updatedAt: string;
  publishedAt: string | null;
}

export interface MenuProduct {
  id: string;
  name: string;
  hindiName: string;
  category: MenuCategory;
  description: string;
  price: number | null;
  discountPrice: number | null;
  servingNote: string;
  image: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isSpicy: boolean;
  stockStatus: StockStatus;
  displayOrder: number;
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  hindiTitle: string;
  caption: string;
  category: GalleryCategory;
  mediaType: 'image' | 'video';
  url: string;
  visible: boolean;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface MediaLibraryItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  folder: 'brand' | 'menu' | 'gallery' | 'banners' | 'general';
  url: string;
  sizeBytes: number;
  createdAt: string;
}

export interface NavItemConfig {
  label: string;
  path: '/' | '/about' | '/menu' | '/gallery';
}

export interface DesignSettings {
  primaryColor: string;
  secondaryColor: string;
  darkColor: string;
  backgroundColor: string;
  creamColor: string;
  textColor: string;
  headingFont: 'Poppins' | 'Montserrat' | 'Playfair Display';
  bodyFont: 'Roboto' | 'DM Sans' | 'Manrope';
  buttonStyle: 'pill' | 'rounded' | 'sharp';
  borderRadius: 'sm' | 'md' | 'lg';
  sectionSpacing: 'compact' | 'normal' | 'spacious';
  headerSticky: boolean;
  headerBgColor: string;
  headerCtaText: string;
  headerCtaLink: string;
  navItems: NavItemConfig[];
  footerDescription: string;
  footerCopyright: string;
}

export interface BusinessSettings {
  businessName: string;
  hindiName: string;
  ownerName: string;
  ownerHindiName: string;
  phone: string;
  whatsapp: string;
  email: string;
  addressLine: string;
  mapsUrl: string;
  hoursNote: string;
  instagram: string;
  facebook: string;
  customLogoUrl: string | null;
  founderPhotoUrl: string | null;
}

export interface SeoPageConfig {
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  canonicalUrl: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number | null;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  orderType: 'Takeaway / Pickup' | 'Local Delivery';
  addressNote: string;
  specialNote: string;
  items: OrderItemSnapshot[];
  totalAmount: number;
  hasUnpricedItems: boolean;
  status: OrderStatus;
  channel: 'website' | 'whatsapp';
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  status: 'new' | 'read' | 'resolved';
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  customerName: string;
  feedback: string;
  rating: number;
  approved: boolean;
  verifiedReply: string;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface AdminUserRecord {
  email: string;
  displayName: string;
  role: 'super_admin';
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface OfferBannerData {
  eyebrow: string;
  heading: string;
  subheading: string;
  offerNote: string;
  buttonText: string;
  buttonLink: string;
}

export interface PublicSitePayload {
  pages: Record<PageKey, PageContent>;
  menu: MenuProduct[];
  gallery: GalleryMediaItem[];
  reviews: ReviewRecord[];
  design: DesignSettings;
  settings: BusinessSettings;
  seo: Record<PageKey, SeoPageConfig>;
  offer: OfferBannerData;
}

export interface AdminDashboardStats {
  totalPages: number;
  totalProducts: number;
  activeProducts: number;
  outOfStockProducts: number;
  totalGalleryImages: number;
  newOrders: number;
  pendingOrders: number;
  completedOrders: number;
  customerEnquiries: number;
  monthlyOrders: { month: string; count: number }[];
}

export interface AdminStatePayload {
  stats: AdminDashboardStats;
  publishedPages: Record<PageKey, PageContent>;
  draftPages: Record<PageKey, PageContent>;
  publishedDesign: DesignSettings;
  draftDesign: DesignSettings;
  offer: OfferBannerData;
  menu: MenuProduct[];
  gallery: GalleryMediaItem[];
  mediaLibrary: MediaLibraryItem[];
  orders: OrderRecord[];
  enquiries: EnquiryRecord[];
  reviews: ReviewRecord[];
  settings: BusinessSettings;
  seo: Record<PageKey, SeoPageConfig>;
  activityLog: ActivityLogEntry[];
  adminUser: {
    email: string;
    displayName: string;
    role: 'super_admin';
  };
}

export interface CmsDatabase {
  adminUser: AdminUserRecord | null;
  publishedPages: Record<PageKey, PageContent>;
  draftPages: Record<PageKey, PageContent>;
  publishedDesign: DesignSettings;
  draftDesign: DesignSettings;
  offer: OfferBannerData;
  menu: MenuProduct[];
  gallery: GalleryMediaItem[];
  mediaLibrary: MediaLibraryItem[];
  orders: OrderRecord[];
  enquiries: EnquiryRecord[];
  reviews: ReviewRecord[];
  settings: BusinessSettings;
  seo: Record<PageKey, SeoPageConfig>;
  activityLog: ActivityLogEntry[];
}
