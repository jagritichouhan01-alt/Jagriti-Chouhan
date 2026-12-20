import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  CMS_GALLERY_CATEGORIES,
  CMS_MENU_CATEGORIES,
  createInitialCmsDatabase,
} from './src/data/cmsDefaults.ts';
import type {
  AdminDashboardStats,
  CmsDatabase,
  GalleryCategory,
  MenuCategory,
  MenuProduct,
  OrderStatus,
  PageKey,
} from './src/types/cms.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'cms-store.json');
const DIST_DIR = path.resolve(__dirname, 'dist');
const PORT = Number(process.env.PORT || 3000);

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Persistent JSON Database (Atomic Temp-File Writes)
// ---------------------------------------------------------------------------
let dbCache: CmsDatabase;
dbCache = loadDatabase();

function writeDatabaseFile(data: CmsDatabase): void {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

function loadDatabase(): CmsDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
      const base = createInitialCmsDatabase();
      return {
        ...base,
        ...parsed,
        publishedPages: { ...base.publishedPages, ...(parsed.publishedPages || {}) },
        draftPages: { ...base.draftPages, ...(parsed.draftPages || {}) },
        publishedDesign: { ...base.publishedDesign, ...(parsed.publishedDesign || {}) },
        draftDesign: { ...base.draftDesign, ...(parsed.draftDesign || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        seo: { ...base.seo, ...(parsed.seo || {}) },
        offer: { ...base.offer, ...(parsed.offer || {}) },
        menu: Array.isArray(parsed.menu) ? parsed.menu : base.menu,
        gallery: Array.isArray(parsed.gallery) ? parsed.gallery : base.gallery,
        mediaLibrary: Array.isArray(parsed.mediaLibrary) ? parsed.mediaLibrary : base.mediaLibrary,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : base.activityLog,
        adminUser: parsed.adminUser ?? null,
      };
    }
  } catch (err) {
    console.error('Failed to load CMS store, initializing defaults:', err);
  }
  const fresh = createInitialCmsDatabase();
  writeDatabaseFile(fresh);
  return fresh;
}

function saveDatabase(data: CmsDatabase = dbCache): void {
  dbCache = data;
  writeDatabaseFile(data);
}

function logActivity(actor: string, action: string, target: string): void {
  dbCache.activityLog.unshift({
    id: `act-${crypto.randomUUID()}`,
    actor,
    action: action.slice(0, 200),
    target: target.slice(0, 100),
    timestamp: new Date().toISOString(),
  });
  dbCache.activityLog = dbCache.activityLog.slice(0, 40);
}

// ---------------------------------------------------------------------------
// Security Helpers (scrypt hashing, timing-safe checks, sessions, rate limit)
// ---------------------------------------------------------------------------
function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const realSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, realSalt, 64).toString('hex');
  return { hash: derived, salt: realSalt };
}

function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sanitizeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed.slice(0, 500);
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeString(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidPageKey(key: string): key is PageKey {
  return key === 'home' || key === 'about' || key === 'menu' || key === 'gallery';
}

interface SessionInfo {
  email: string;
  displayName: string;
  role: 'super_admin';
  expiresAt: number;
}

const sessions = new Map<string, SessionInfo>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

function isRateLimited(ip: string): boolean {
  const record = loginAttempts.get(ip);
  if (!record) return false;
  if (Date.now() > record.resetAt) {
    loginAttempts.delete(ip);
    return false;
  }
  return record.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (!envPass) return null;
  const envEmail = (process.env.ADMIN_EMAIL || 'jagritichouhan01@gmail.com').trim().toLowerCase();
  return { email: envEmail, password: envPass };
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length >= 32 ? token : null;
}

interface AuthedRequest extends Request {
  adminSession?: SessionInfo;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const session = sessions.get(token);
  if (!session || Date.now() > session.expiresAt) {
    if (session) sessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  if (session.role !== 'super_admin') {
    res.status(403).json({ error: 'Super Admin role required.' });
    return;
  }
  req.adminSession = session;
  next();
}

function computeStats(): AdminDashboardStats {
  const activeProducts = dbCache.menu.filter((m) => m.stockStatus === 'available').length;
  const outOfStockProducts = dbCache.menu.filter((m) => m.stockStatus === 'out_of_stock').length;
  const newOrders = dbCache.orders.filter((o) => o.status === 'new').length;
  const pendingOrders = dbCache.orders.filter(
    (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'preparing'
  ).length;
  const completedOrders = dbCache.orders.filter((o) => o.status === 'completed').length;

  // Monthly orders computed strictly from actual stored order records
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const counts = new Map<string, number>();
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
    counts.set(label, 0);
  }
  for (const order of dbCache.orders) {
    const d = new Date(order.createdAt);
    if (!Number.isNaN(d.getTime())) {
      const label = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
      if (counts.has(label)) {
        counts.set(label, (counts.get(label) || 0) + 1);
      }
    }
  }

  return {
    totalPages: Object.keys(dbCache.publishedPages).length,
    totalProducts: dbCache.menu.length,
    activeProducts,
    outOfStockProducts,
    totalGalleryImages: dbCache.gallery.length,
    newOrders,
    pendingOrders,
    completedOrders,
    customerEnquiries: dbCache.enquiries.length,
    monthlyOrders: Array.from(counts.entries()).map(([month, count]) => ({ month, count })),
  };
}

// ---------------------------------------------------------------------------
// Express Setup
// ---------------------------------------------------------------------------
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Safe static serving for uploaded media (path-traversal confined)
const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};

app.get('/api/media/:filename', (req, res) => {
  const rawName = String(req.params.filename || '');
  if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
    res.status(400).json({ error: 'Invalid filename' });
    return;
  }
  const resolved = path.resolve(UPLOAD_DIR, rawName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Media not found' });
    return;
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(resolved);
});

// ---------------------------------------------------------------------------
// SEO: Sitemap.xml & Robots.txt
// ---------------------------------------------------------------------------
app.get('/sitemap.xml', (req, res) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const urls = ['/', '/about', '/menu', '/gallery'];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${baseUrl}${u}</loc>
    <changefreq>${u === '/menu' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${u === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(xml);
});

app.get('/robots.txt', (req, res) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

// ---------------------------------------------------------------------------
// Public API Routes
// ---------------------------------------------------------------------------
app.get('/api/public/site', (_req, res) => {
  res.json({
    pages: dbCache.publishedPages,
    menu: [...dbCache.menu].sort((a, b) => a.displayOrder - b.displayOrder),
    gallery: [...dbCache.gallery]
      .filter((g) => g.visible)
      .sort((a, b) => a.displayOrder - b.displayOrder),
    reviews: dbCache.reviews.filter((r) => r.approved),
    design: dbCache.publishedDesign,
    settings: dbCache.settings,
    seo: dbCache.seo,
    offer: dbCache.offer,
  });
});

app.post('/api/public/orders', (req, res) => {
  const body = req.body || {};
  const itemsRaw = Array.isArray(body.items) ? body.items : [];
  if (itemsRaw.length === 0 || itemsRaw.length > 50) {
    res.status(400).json({ error: 'Order must contain between 1 and 50 items.' });
    return;
  }

  const verifiedItems = [];
  let totalAmount = 0;
  let hasUnpricedItems = false;

  for (const entry of itemsRaw) {
    const product = dbCache.menu.find((m) => m.id === String(entry?.productId || ''));
    const quantity = Math.max(1, Math.min(50, Math.floor(Number(entry?.quantity) || 1)));
    if (!product) continue;
    const effectivePrice =
      product.discountPrice !== null && product.discountPrice >= 0
        ? product.discountPrice
        : product.price;
    if (effectivePrice === null) {
      hasUnpricedItems = true;
    } else {
      totalAmount += effectivePrice * quantity;
    }
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      quantity,
      unitPrice: effectivePrice,
    });
  }

  if (verifiedItems.length === 0) {
    res.status(400).json({ error: 'No valid menu items in order.' });
    return;
  }

  const orderId = `ord-${crypto.randomUUID()}`;
  const orderNumber = `RM-${String(dbCache.orders.length + 1001)}`;
  const now = new Date().toISOString();

  const record = {
    id: orderId,
    orderNumber,
    customerName: sanitizeString(body.customerName, 100) || 'Guest Customer',
    customerPhone: sanitizeString(body.customerPhone, 20),
    orderType: body.orderType === 'Local Delivery' ? ('Local Delivery' as const) : ('Takeaway / Pickup' as const),
    addressNote: sanitizeString(body.addressNote, 300),
    specialNote: sanitizeString(body.specialNote, 300),
    items: verifiedItems,
    totalAmount,
    hasUnpricedItems,
    status: 'new' as OrderStatus,
    channel: body.channel === 'whatsapp' ? ('whatsapp' as const) : ('website' as const),
    createdAt: now,
    updatedAt: now,
  };

  dbCache.orders.unshift(record);
  logActivity('Customer', `Submitted order ${orderNumber}`, 'Orders');
  saveDatabase();

  res.status(201).json({ order: record });
});

app.post('/api/public/enquiries', (req, res) => {
  const body = req.body || {};
  const name = sanitizeString(body.name, 100);
  const mobile = sanitizeString(body.mobile, 20);
  const email = sanitizeString(body.email, 120);
  const message = sanitizeString(body.message, 1000);

  if (!name || !/^[0-9+\-\s]{10,16}$/.test(mobile) || message.length < 5) {
    res.status(400).json({ error: 'Please provide a valid name, mobile number, and message.' });
    return;
  }

  const record = {
    id: `enq-${crypto.randomUUID()}`,
    name,
    mobile,
    email,
    message,
    status: 'new' as const,
    createdAt: new Date().toISOString(),
  };

  dbCache.enquiries.unshift(record);
  logActivity('Visitor', `Sent contact enquiry from ${name}`, 'Enquiries');
  saveDatabase();

  res.status(201).json({ enquiry: record });
});

// ---------------------------------------------------------------------------
// Admin Authentication Routes
// ---------------------------------------------------------------------------
app.get('/api/admin/auth/status', (_req, res) => {
  const envAdmin = getEnvAdminCredentials();
  res.json({
    setupRequired: !envAdmin && !dbCache.adminUser,
    configuredViaEnv: Boolean(envAdmin),
    ownerEmailHint: envAdmin ? envAdmin.email : dbCache.adminUser?.email || 'jagritichouhan01@gmail.com',
  });
});

app.post('/api/admin/auth/setup', (req, res) => {
  const envAdmin = getEnvAdminCredentials();
  if (envAdmin || dbCache.adminUser) {
    res.status(403).json({ error: 'Super Admin account is already configured.' });
    return;
  }

  const email = sanitizeString(req.body?.email, 120).toLowerCase();
  const displayName = sanitizeString(req.body?.displayName, 80) || 'Jagriti Kumari';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid admin email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  dbCache.adminUser = {
    email,
    displayName,
    role: 'super_admin',
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };
  logActivity(displayName, 'Completed initial Super Admin account setup', 'Security');
  saveDatabase();

  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    email,
    displayName,
    role: 'super_admin',
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  });

  res.status(201).json({
    token,
    user: { email, displayName, role: 'super_admin' },
  });
});

app.post('/api/admin/auth/login', (req, res) => {
  const ip = req.ip || 'unknown';
  if (isRateLimited(ip)) {
    res.status(429).json({
      error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
    });
    return;
  }

  const email = sanitizeString(req.body?.email, 120).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const rememberMe = Boolean(req.body?.rememberMe);

  const envAdmin = getEnvAdminCredentials();
  let authenticated = false;
  let user = { email: '', displayName: 'Jagriti Kumari', role: 'super_admin' as const };

  if (envAdmin) {
    if (safeEqualString(email, envAdmin.email) && safeEqualString(password, envAdmin.password)) {
      authenticated = true;
      user = { email: envAdmin.email, displayName: 'Jagriti Kumari', role: 'super_admin' };
    }
  } else if (dbCache.adminUser) {
    if (
      safeEqualString(email, dbCache.adminUser.email) &&
      verifyPassword(password, dbCache.adminUser.passwordHash, dbCache.adminUser.salt)
    ) {
      authenticated = true;
      user = {
        email: dbCache.adminUser.email,
        displayName: dbCache.adminUser.displayName,
        role: 'super_admin',
      };
    }
  } else {
    res.status(409).json({ error: 'Initial Super Admin setup is required first.' });
    return;
  }

  if (!authenticated) {
    recordFailedLogin(ip);
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  clearLoginAttempts(ip);
  const ttlMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000;
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { ...user, expiresAt: Date.now() + ttlMs });

  logActivity(user.displayName, 'Signed in to Super Admin Dashboard', 'Auth');
  saveDatabase();

  res.json({ token, user });
});

app.post('/api/admin/auth/logout', (req, res) => {
  const token = extractBearer(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/admin/auth/me', requireAdmin, (req: AuthedRequest, res) => {
  res.json({ user: req.adminSession });
});

// ---------------------------------------------------------------------------
// Protected Super Admin CMS Endpoints
// ---------------------------------------------------------------------------
app.get('/api/admin/state', requireAdmin, (req: AuthedRequest, res) => {
  res.json({
    stats: computeStats(),
    publishedPages: dbCache.publishedPages,
    draftPages: dbCache.draftPages,
    publishedDesign: dbCache.publishedDesign,
    draftDesign: dbCache.draftDesign,
    offer: dbCache.offer,
    menu: [...dbCache.menu].sort((a, b) => a.displayOrder - b.displayOrder),
    gallery: [...dbCache.gallery].sort((a, b) => a.displayOrder - b.displayOrder),
    mediaLibrary: dbCache.mediaLibrary,
    orders: dbCache.orders,
    enquiries: dbCache.enquiries,
    reviews: dbCache.reviews,
    settings: dbCache.settings,
    seo: dbCache.seo,
    activityLog: dbCache.activityLog,
    adminUser: {
      email: req.adminSession!.email,
      displayName: req.adminSession!.displayName,
      role: req.adminSession!.role,
    },
  });
});

// Page Draft / Publish / Discard
app.put('/api/admin/pages/:pageKey/draft', requireAdmin, (req: AuthedRequest, res) => {
  const pageKey = req.params.pageKey;
  if (!isValidPageKey(pageKey)) {
    res.status(400).json({ error: 'Invalid page key.' });
    return;
  }
  const incoming = req.body?.page;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid page payload.' });
    return;
  }
  const current = dbCache.draftPages[pageKey];
  const updatedSections = Array.isArray(incoming.sections)
    ? incoming.sections.slice(0, 30).map((s: Record<string, unknown>, idx: number) => ({
        id: sanitizeString(s.id, 60) || `sec-${idx}`,
        key: sanitizeString(s.key, 60) || `custom_${idx}`,
        title: sanitizeString(s.title, 180),
        hindiTitle: sanitizeString(s.hindiTitle, 180),
        subtitle: sanitizeString(s.subtitle, 220),
        body: sanitizeString(s.body, 1800),
        imageUrl: sanitizeUrl(s.imageUrl),
        buttonText: sanitizeString(s.buttonText, 80),
        buttonLink: sanitizeUrl(s.buttonLink) || sanitizeString(s.buttonLink, 120),
        visible: Boolean(s.visible),
        order: Number.isFinite(Number(s.order)) ? Number(s.order) : idx + 1,
        isCustom: Boolean(s.isCustom),
      }))
    : current.sections;

  dbCache.draftPages[pageKey] = {
    ...current,
    bannerImageUrl: sanitizeUrl(incoming.bannerImageUrl) || current.bannerImageUrl,
    mainHeading: sanitizeString(incoming.mainHeading, 180) || current.mainHeading,
    hindiHeading: sanitizeString(incoming.hindiHeading, 180),
    englishHeading: sanitizeString(incoming.englishHeading, 180),
    subheading: sanitizeString(incoming.subheading, 240),
    description: sanitizeString(incoming.description, 1000),
    tagline: sanitizeString(incoming.tagline, 200),
    ctaPrimaryText: sanitizeString(incoming.ctaPrimaryText, 80),
    ctaPrimaryLink: sanitizeString(incoming.ctaPrimaryLink, 120),
    ctaSecondaryText: sanitizeString(incoming.ctaSecondaryText, 80),
    ctaSecondaryLink: sanitizeString(incoming.ctaSecondaryLink, 120),
    sections: updatedSections,
    updatedAt: new Date().toISOString(),
  };

  logActivity(req.adminSession!.displayName, `Saved draft for ${current.label}`, 'Pages');
  saveDatabase();
  res.json({ page: dbCache.draftPages[pageKey] });
});

app.post('/api/admin/pages/:pageKey/publish', requireAdmin, (req: AuthedRequest, res) => {
  const pageKey = req.params.pageKey;
  if (!isValidPageKey(pageKey)) {
    res.status(400).json({ error: 'Invalid page key.' });
    return;
  }
  const now = new Date().toISOString();
  dbCache.draftPages[pageKey].publishedAt = now;
  dbCache.draftPages[pageKey].updatedAt = now;
  dbCache.publishedPages[pageKey] = JSON.parse(JSON.stringify(dbCache.draftPages[pageKey]));
  logActivity(
    req.adminSession!.displayName,
    `Published changes to ${dbCache.publishedPages[pageKey].label}`,
    'Pages'
  );
  saveDatabase();
  res.json({ page: dbCache.publishedPages[pageKey] });
});

app.post('/api/admin/pages/:pageKey/discard', requireAdmin, (req: AuthedRequest, res) => {
  const pageKey = req.params.pageKey;
  if (!isValidPageKey(pageKey)) {
    res.status(400).json({ error: 'Invalid page key.' });
    return;
  }
  dbCache.draftPages[pageKey] = JSON.parse(JSON.stringify(dbCache.publishedPages[pageKey]));
  logActivity(
    req.adminSession!.displayName,
    `Discarded draft for ${dbCache.publishedPages[pageKey].label}`,
    'Pages'
  );
  saveDatabase();
  res.json({ page: dbCache.draftPages[pageKey] });
});

// Offer Banner Update
app.put('/api/admin/offer', requireAdmin, (req: AuthedRequest, res) => {
  const body = req.body || {};
  dbCache.offer = {
    eyebrow: sanitizeString(body.eyebrow, 100),
    heading: sanitizeString(body.heading, 180) || dbCache.offer.heading,
    subheading: sanitizeString(body.subheading, 200),
    offerNote: sanitizeString(body.offerNote, 500),
    buttonText: sanitizeString(body.buttonText, 60) || 'Order Now',
    buttonLink: sanitizeString(body.buttonLink, 120) || '/menu',
  };
  logActivity(req.adminSession!.displayName, 'Updated Special Offer banner', 'Offers');
  saveDatabase();
  res.json({ offer: dbCache.offer });
});

// Menu CRUD
function sanitizeProductInput(body: Record<string, unknown>, existing?: MenuProduct): MenuProduct {
  const catRaw = String(body.category || existing?.category || 'Steamed Momos');
  const category: MenuCategory = CMS_MENU_CATEGORIES.includes(catRaw as MenuCategory)
    ? (catRaw as MenuCategory)
    : 'Steamed Momos';
  const stockRaw = String(body.stockStatus || existing?.stockStatus || 'available');
  const stockStatus =
    stockRaw === 'unavailable' || stockRaw === 'out_of_stock' ? stockRaw : 'available';

  const priceNum =
    body.price === null || body.price === '' || body.price === undefined
      ? null
      : Math.max(0, Number(body.price));
  const discountNum =
    body.discountPrice === null || body.discountPrice === '' || body.discountPrice === undefined
      ? null
      : Math.max(0, Number(body.discountPrice));

  return {
    id: existing?.id || `prod-${crypto.randomUUID()}`,
    name: sanitizeString(body.name, 120) || existing?.name || 'New Dish',
    hindiName: sanitizeString(body.hindiName, 120),
    category,
    description: sanitizeString(body.description, 500),
    price: Number.isFinite(priceNum) ? priceNum : null,
    discountPrice: Number.isFinite(discountNum) ? discountNum : null,
    servingNote: sanitizeString(body.servingNote, 60) || 'Served Hot',
    image: sanitizeUrl(body.image) || existing?.image || '',
    isFeatured: Boolean(body.isFeatured),
    isBestSeller: Boolean(body.isBestSeller),
    isSpicy: Boolean(body.isSpicy),
    stockStatus,
    displayOrder: Number.isFinite(Number(body.displayOrder))
      ? Number(body.displayOrder)
      : existing?.displayOrder ?? dbCache.menu.length + 1,
  };
}

app.post('/api/admin/menu', requireAdmin, (req: AuthedRequest, res) => {
  const product = sanitizeProductInput(req.body || {});
  dbCache.menu.push(product);
  logActivity(req.adminSession!.displayName, `Added menu product: ${product.name}`, 'Menu');
  saveDatabase();
  res.status(201).json({ product });
});

app.put('/api/admin/menu/:id', requireAdmin, (req: AuthedRequest, res) => {
  const idx = dbCache.menu.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const updated = sanitizeProductInput(req.body || {}, dbCache.menu[idx]);
  dbCache.menu[idx] = updated;
  logActivity(req.adminSession!.displayName, `Updated menu product: ${updated.name}`, 'Menu');
  saveDatabase();
  res.json({ product: updated });
});

app.delete('/api/admin/menu/:id', requireAdmin, (req: AuthedRequest, res) => {
  const idx = dbCache.menu.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const [removed] = dbCache.menu.splice(idx, 1);
  logActivity(req.adminSession!.displayName, `Deleted menu product: ${removed.name}`, 'Menu');
  saveDatabase();
  res.json({ ok: true });
});

// Gallery CRUD
app.post('/api/admin/gallery', requireAdmin, (req: AuthedRequest, res) => {
  const body = req.body || {};
  const url = sanitizeUrl(body.url);
  if (!url) {
    res.status(400).json({ error: 'Please provide a valid image or video URL.' });
    return;
  }
  const category: GalleryCategory = CMS_GALLERY_CATEGORIES.includes(body.category)
    ? body.category
    : 'Steamed Momos';
  const item = {
    id: `gal-${crypto.randomUUID()}`,
    title: sanitizeString(body.title, 120) || 'Rajveer Momos Highlight',
    hindiTitle: sanitizeString(body.hindiTitle, 120),
    caption: sanitizeString(body.caption, 350),
    category,
    mediaType: body.mediaType === 'video' ? ('video' as const) : ('image' as const),
    url,
    visible: body.visible !== false,
    isFeatured: Boolean(body.isFeatured),
    displayOrder: Number.isFinite(Number(body.displayOrder))
      ? Number(body.displayOrder)
      : dbCache.gallery.length + 1,
    createdAt: new Date().toISOString(),
  };
  dbCache.gallery.push(item);
  logActivity(req.adminSession!.displayName, `Added gallery item: ${item.title}`, 'Gallery');
  saveDatabase();
  res.status(201).json({ item });
});

app.put('/api/admin/gallery/:id', requireAdmin, (req: AuthedRequest, res) => {
  const idx = dbCache.gallery.findIndex((g) => g.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Gallery item not found.' });
    return;
  }
  const current = dbCache.gallery[idx];
  const body = req.body || {};
  const category: GalleryCategory = CMS_GALLERY_CATEGORIES.includes(body.category)
    ? body.category
    : current.category;
  dbCache.gallery[idx] = {
    ...current,
    title: sanitizeString(body.title, 120) || current.title,
    hindiTitle: sanitizeString(body.hindiTitle, 120),
    caption: sanitizeString(body.caption, 350),
    category,
    mediaType: body.mediaType === 'video' ? 'video' : body.mediaType === 'image' ? 'image' : current.mediaType,
    url: sanitizeUrl(body.url) || current.url,
    visible: typeof body.visible === 'boolean' ? body.visible : current.visible,
    isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : current.isFeatured,
    displayOrder: Number.isFinite(Number(body.displayOrder))
      ? Number(body.displayOrder)
      : current.displayOrder,
  };
  logActivity(req.adminSession!.displayName, `Updated gallery item: ${dbCache.gallery[idx].title}`, 'Gallery');
  saveDatabase();
  res.json({ item: dbCache.gallery[idx] });
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req: AuthedRequest, res) => {
  const idx = dbCache.gallery.findIndex((g) => g.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Gallery item not found.' });
    return;
  }
  const [removed] = dbCache.gallery.splice(idx, 1);
  logActivity(req.adminSession!.displayName, `Deleted gallery item: ${removed.title}`, 'Gallery');
  saveDatabase();
  res.json({ ok: true });
});

// Media Library Upload & Management (Strict MIME allowlist, no SVG, max 4 MB)
app.post('/api/admin/media', requireAdmin, (req: AuthedRequest, res) => {
  const body = req.body || {};
  const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
  const originalName = sanitizeString(body.originalName, 120) || 'uploaded-media';
  const folderRaw = String(body.folder || 'general');
  const folder = ['brand', 'menu', 'gallery', 'banners', 'general'].includes(folderRaw)
    ? (folderRaw as 'brand' | 'menu' | 'gallery' | 'banners' | 'general')
    : 'general';

  const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
  if (!match) {
    res.status(400).json({ error: 'Invalid base64 media payload.' });
    return;
  }
  const mimeType = match[1].toLowerCase();
  const ext = ALLOWED_MIME_EXT[mimeType];
  if (!ext) {
    res.status(400).json({ error: 'Unsupported file type. Allowed: JPG, PNG, WebP, GIF, MP4, WebM.' });
    return;
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 4 * 1024 * 1024) {
    res.status(400).json({ error: 'File exceeds the 4 MB upload limit.' });
    return;
  }

  const filename = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(UPLOAD_DIR, filename);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid destination path.' });
    return;
  }
  fs.writeFileSync(targetPath, buffer);

  const item = {
    id: `med-${crypto.randomUUID()}`,
    filename,
    originalName,
    mimeType,
    folder,
    url: `/api/media/${filename}`,
    sizeBytes: buffer.length,
    createdAt: new Date().toISOString(),
  };
  dbCache.mediaLibrary.unshift(item);
  logActivity(req.adminSession!.displayName, `Uploaded media: ${originalName}`, 'Media Library');
  saveDatabase();
  res.status(201).json({ item });
});

app.put('/api/admin/media/:id', requireAdmin, (req: AuthedRequest, res) => {
  const item = dbCache.mediaLibrary.find((m) => m.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  item.originalName = sanitizeString(req.body?.originalName, 120) || item.originalName;
  const folderRaw = String(req.body?.folder || item.folder);
  if (['brand', 'menu', 'gallery', 'banners', 'general'].includes(folderRaw)) {
    item.folder = folderRaw as typeof item.folder;
  }
  logActivity(req.adminSession!.displayName, `Renamed media: ${item.originalName}`, 'Media Library');
  saveDatabase();
  res.json({ item });
});

app.delete('/api/admin/media/:id', requireAdmin, (req: AuthedRequest, res) => {
  const idx = dbCache.mediaLibrary.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  const [removed] = dbCache.mediaLibrary.splice(idx, 1);
  if (removed.url.startsWith('/api/media/')) {
    const filePath = path.resolve(UPLOAD_DIR, removed.filename);
    if (filePath.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  logActivity(req.adminSession!.displayName, `Deleted media: ${removed.originalName}`, 'Media Library');
  saveDatabase();
  res.json({ ok: true });
});

// Design Theme Draft / Publish
app.put('/api/admin/design/draft', requireAdmin, (req: AuthedRequest, res) => {
  const b = req.body || {};
  const hex = (v: unknown, fallback: string) =>
    typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;

  const cur = dbCache.draftDesign;
  dbCache.draftDesign = {
    ...cur,
    primaryColor: hex(b.primaryColor, cur.primaryColor),
    secondaryColor: hex(b.secondaryColor, cur.secondaryColor),
    darkColor: hex(b.darkColor, cur.darkColor),
    backgroundColor: hex(b.backgroundColor, cur.backgroundColor),
    creamColor: hex(b.creamColor, cur.creamColor),
    textColor: hex(b.textColor, cur.textColor),
    headingFont: ['Poppins', 'Montserrat', 'Playfair Display'].includes(b.headingFont)
      ? b.headingFont
      : cur.headingFont,
    bodyFont: ['Roboto', 'DM Sans', 'Manrope'].includes(b.bodyFont) ? b.bodyFont : cur.bodyFont,
    buttonStyle: ['pill', 'rounded', 'sharp'].includes(b.buttonStyle) ? b.buttonStyle : cur.buttonStyle,
    borderRadius: ['sm', 'md', 'lg'].includes(b.borderRadius) ? b.borderRadius : cur.borderRadius,
    sectionSpacing: ['compact', 'normal', 'spacious'].includes(b.sectionSpacing)
      ? b.sectionSpacing
      : cur.sectionSpacing,
    headerSticky: typeof b.headerSticky === 'boolean' ? b.headerSticky : cur.headerSticky,
    headerBgColor: hex(b.headerBgColor, cur.headerBgColor),
    headerCtaText: sanitizeString(b.headerCtaText, 40) || cur.headerCtaText,
    headerCtaLink: sanitizeString(b.headerCtaLink, 80) || cur.headerCtaLink,
    navItems: Array.isArray(b.navItems)
      ? b.navItems
          .filter((n: Record<string, unknown>) =>
            ['/', '/about', '/menu', '/gallery'].includes(String(n?.path))
          )
          .slice(0, 4)
          .map((n: Record<string, unknown>) => ({
            label: sanitizeString(n.label, 30) || 'Page',
            path: n.path as '/' | '/about' | '/menu' | '/gallery',
          }))
      : cur.navItems,
    footerDescription: sanitizeString(b.footerDescription, 400),
    footerCopyright: sanitizeString(b.footerCopyright, 120) || cur.footerCopyright,
  };
  logActivity(req.adminSession!.displayName, 'Saved website design draft', 'Design');
  saveDatabase();
  res.json({ design: dbCache.draftDesign });
});

app.post('/api/admin/design/publish', requireAdmin, (req: AuthedRequest, res) => {
  dbCache.publishedDesign = JSON.parse(JSON.stringify(dbCache.draftDesign));
  logActivity(req.adminSession!.displayName, 'Published global website design & theme', 'Design');
  saveDatabase();
  res.json({ design: dbCache.publishedDesign });
});

// Orders Management
app.put('/api/admin/orders/:id', requireAdmin, (req: AuthedRequest, res) => {
  const order = dbCache.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const allowed: OrderStatus[] = [
    'new',
    'pending',
    'confirmed',
    'preparing',
    'completed',
    'cancelled',
  ];
  const nextStatus = String(req.body?.status || '') as OrderStatus;
  if (!allowed.includes(nextStatus)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }
  order.status = nextStatus;
  order.updatedAt = new Date().toISOString();
  logActivity(
    req.adminSession!.displayName,
    `Updated ${order.orderNumber} status to ${nextStatus}`,
    'Orders'
  );
  saveDatabase();
  res.json({ order });
});

// Enquiries Management
app.put('/api/admin/enquiries/:id', requireAdmin, (req: AuthedRequest, res) => {
  const enq = dbCache.enquiries.find((e) => e.id === req.params.id);
  if (!enq) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  const status = String(req.body?.status || '');
  if (status === 'new' || status === 'read' || status === 'resolved') {
    enq.status = status;
    saveDatabase();
  }
  res.json({ enquiry: enq });
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req: AuthedRequest, res) => {
  const idx = dbCache.enquiries.findIndex((e) => e.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  dbCache.enquiries.splice(idx, 1);
  logActivity(req.adminSession!.displayName, 'Deleted customer enquiry', 'Enquiries');
  saveDatabase();
  res.json({ ok: true });
});

// Reviews Management
app.post('/api/admin/reviews', requireAdmin, (req: AuthedRequest, res) => {
  const body = req.body || {};
  const customerName = sanitizeString(body.customerName, 100);
  const feedback = sanitizeString(body.feedback, 600);
  if (!customerName || !feedback) {
    res.status(400).json({ error: 'Customer name and feedback are required.' });
    return;
  }
  const review = {
    id: `rev-${crypto.randomUUID()}`,
    customerName,
    feedback,
    rating: Math.max(1, Math.min(5, Math.floor(Number(body.rating) || 5))),
    approved: Boolean(body.approved),
    verifiedReply: sanitizeString(body.verifiedReply, 400),
    createdAt: new Date().toISOString(),
  };
  dbCache.reviews.unshift(review);
  logActivity(req.adminSession!.displayName, `Added verified review from ${customerName}`, 'Reviews');
  saveDatabase();
  res.status(201).json({ review });
});

app.put('/api/admin/reviews/:id', requireAdmin, (req: AuthedRequest, res) => {
  const rev = dbCache.reviews.find((r) => r.id === req.params.id);
  if (!rev) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  const body = req.body || {};
  if (typeof body.approved === 'boolean') rev.approved = body.approved;
  if (typeof body.verifiedReply === 'string') rev.verifiedReply = sanitizeString(body.verifiedReply, 400);
  if (body.rating !== undefined) rev.rating = Math.max(1, Math.min(5, Math.floor(Number(body.rating) || 5)));
  if (typeof body.customerName === 'string') rev.customerName = sanitizeString(body.customerName, 100) || rev.customerName;
  if (typeof body.feedback === 'string') rev.feedback = sanitizeString(body.feedback, 600) || rev.feedback;
  logActivity(req.adminSession!.displayName, `Updated review from ${rev.customerName}`, 'Reviews');
  saveDatabase();
  res.json({ review: rev });
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req: AuthedRequest, res) => {
  const idx = dbCache.reviews.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  const [removed] = dbCache.reviews.splice(idx, 1);
  logActivity(req.adminSession!.displayName, `Deleted review from ${removed.customerName}`, 'Reviews');
  saveDatabase();
  res.json({ ok: true });
});

// Business Settings
app.put('/api/admin/settings', requireAdmin, (req: AuthedRequest, res) => {
  const b = req.body || {};
  const cur = dbCache.settings;
  dbCache.settings = {
    businessName: sanitizeString(b.businessName, 100) || cur.businessName,
    hindiName: sanitizeString(b.hindiName, 100) || cur.hindiName,
    ownerName: sanitizeString(b.ownerName, 100) || cur.ownerName,
    ownerHindiName: sanitizeString(b.ownerHindiName, 100) || cur.ownerHindiName,
    phone: sanitizeString(b.phone, 30),
    whatsapp: sanitizeString(b.whatsapp, 30),
    email: sanitizeString(b.email, 120),
    addressLine: sanitizeString(b.addressLine, 240) || cur.addressLine,
    mapsUrl: sanitizeUrl(b.mapsUrl) || cur.mapsUrl,
    hoursNote: sanitizeString(b.hoursNote, 160),
    instagram: sanitizeUrl(b.instagram),
    facebook: sanitizeUrl(b.facebook),
    customLogoUrl: b.customLogoUrl === null ? null : sanitizeUrl(b.customLogoUrl) || cur.customLogoUrl,
    founderPhotoUrl: b.founderPhotoUrl === null ? null : sanitizeUrl(b.founderPhotoUrl) || cur.founderPhotoUrl,
  };
  logActivity(req.adminSession!.displayName, 'Updated Business Settings', 'Settings');
  saveDatabase();
  res.json({ settings: dbCache.settings });
});

// SEO Settings
app.put('/api/admin/seo', requireAdmin, (req: AuthedRequest, res) => {
  const incoming = req.body?.seo || {};
  for (const key of ['home', 'about', 'menu', 'gallery'] as PageKey[]) {
    if (incoming[key] && typeof incoming[key] === 'object') {
      const s = incoming[key];
      dbCache.seo[key] = {
        title: sanitizeString(s.title, 120) || dbCache.seo[key].title,
        description: sanitizeString(s.description, 260),
        keywords: sanitizeString(s.keywords, 300),
        ogImage: sanitizeUrl(s.ogImage) || dbCache.seo[key].ogImage,
        canonicalUrl: sanitizeString(s.canonicalUrl, 200) || dbCache.seo[key].canonicalUrl,
      };
    }
  }
  logActivity(req.adminSession!.displayName, 'Updated SEO settings for site pages', 'SEO');
  saveDatabase();
  res.json({ seo: dbCache.seo });
});

// ---------------------------------------------------------------------------
// Mount Vite in dev, static dist in prod
// ---------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rajveer Momos CMS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
