import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { BusinessSettings, MenuProduct, OrderRecord } from '../types/cms';
import { cmsApi } from '../services/cmsApi';
import { formatWhatsAppNumber, getUnitPrice } from '../utils/safeUrl';
import { FoodImage } from './FoodImage';

export interface CartEntry {
  item: MenuProduct;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  cart: CartEntry[];
  settings: BusinessSettings;
  onClose: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onNavigate: (to: string) => void;
  onNotify: (msg: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  cart,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNavigate,
  onNotify,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [addressNote, setAddressNote] = useState('');
  const [orderType, setOrderType] = useState<'Takeaway / Pickup' | 'Local Delivery'>(
    'Takeaway / Pickup'
  );
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (!open) return null;

  const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const hasUnpricedItems = cart.some((entry) => getUnitPrice(entry.item) === null);
  const subtotal = cart.reduce((sum, entry) => {
    const unit = getUnitPrice(entry.item);
    return sum + (unit ?? 0) * entry.quantity;
  }, 0);

  const buildOrderMessage = (orderNumber?: string) => {
    const lines: string[] = [
      `Namaste ${settings.businessName}!${orderNumber ? ` Order #${orderNumber}` : ''} I would like to place an order:`,
      '',
      ...cart.map((entry, idx) => {
        const unit = getUnitPrice(entry.item);
        const priceLabel =
          unit !== null ? `₹${unit * entry.quantity}` : 'Price to confirm';
        return `${idx + 1}. ${entry.item.name} × ${entry.quantity} (${priceLabel})`;
      }),
      '',
    ];
    if (!hasUnpricedItems && subtotal > 0) {
      lines.push(`Estimated Total: ₹${subtotal}`);
    } else if (subtotal > 0) {
      lines.push(`Subtotal (priced items): ₹${subtotal} + items to confirm`);
    }
    lines.push(`Order Type: ${orderType}`);
    if (customerName.trim()) lines.push(`Name: ${customerName.trim()}`);
    if (customerPhone.trim()) lines.push(`Phone: ${customerPhone.trim()}`);
    if (orderType === 'Local Delivery' && addressNote.trim()) {
      lines.push(`Address: ${addressNote.trim()}`);
    }
    if (note.trim()) lines.push(`Special Note: ${note.trim()}`);
    lines.push(`Location: ${settings.addressLine}`);
    return lines.join('\n');
  };

  const sanitizedWhatsApp = formatWhatsAppNumber(settings.whatsapp);
  const hasValidWhatsApp = sanitizedWhatsApp.length >= 10;

  const lastMessage = confirmedOrder
    ? `Namaste ${settings.businessName}! I placed Order #${confirmedOrder.orderNumber} (${confirmedOrder.orderType}).\nName: ${confirmedOrder.customerName}\nItems: ${confirmedOrder.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}`
    : buildOrderMessage();

  const whatsappUrl = hasValidWhatsApp
    ? `https://wa.me/${sanitizedWhatsApp}?text=${encodeURIComponent(lastMessage)}`
    : '';

  const handlePlaceOrder = async (channel: 'website' | 'whatsapp') => {
    setOrderError(null);
    setPlacing(true);
    try {
      const { order } = await cmsApi.submitOrder({
        customerName: customerName.trim() || 'Walk-in Guest',
        customerPhone: customerPhone.trim(),
        orderType,
        addressNote: orderType === 'Local Delivery' ? addressNote.trim() : '',
        specialNote: note.trim(),
        items: cart.map((entry) => ({
          productId: entry.item.id,
          quantity: entry.quantity,
        })),
        channel,
      });
      setConfirmedOrder(order);
      onClearCart();
      onNotify(`Order #${order.orderNumber} placed successfully!`);
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : 'Could not save order. Please try again.'
      );
    } finally {
      setPlacing(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lastMessage);
      setCopied(true);
      onNotify('Order summary copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Could not copy automatically. Please select and copy the summary.');
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setOrderError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your Rajveer Momos Order Cart"
    >
      <div
        className="fixed inset-0 bg-[#171313]/65 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-5 py-4 bg-[#171313] text-white flex items-center justify-between border-b-2 border-[#F7C928]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F7C928]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold leading-none">Your Order Cart</h2>
              <p className="text-xs text-[#FFE875] mt-1 tabular-nums">
                {confirmedOrder
                  ? `Order #${confirmedOrder.orderNumber} confirmed`
                  : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} selected`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {confirmedOrder ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FFF8DD] text-[#B50912] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B50912]">
                  Order Received
                </p>
                <h3 className="text-2xl font-extrabold text-[#171313]">
                  #{confirmedOrder.orderNumber}
                </h3>
                <p className="text-sm text-[#554D4D] max-w-xs mx-auto">
                  Your order is now visible to {settings.businessName} in the Admin Dashboard.
                </p>
              </div>

              <div className="rounded-xl bg-[#FAF7F5] border border-[#171313]/10 p-4 text-left space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#554D4D]">Type</span>
                  <span className="font-bold text-[#171313]">{confirmedOrder.orderType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#554D4D]">Items</span>
                  <span className="font-bold text-[#171313] tabular-nums">
                    {confirmedOrder.items.reduce((s, i) => s + i.quantity, 0)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#171313]/10 pt-2">
                  <span className="text-[#554D4D]">Total</span>
                  <span className="font-extrabold text-[#B50912] tabular-nums">
                    {confirmedOrder.hasUnpricedItems && confirmedOrder.totalAmount === 0
                      ? 'To be confirmed'
                      : `₹${confirmedOrder.totalAmount}${confirmedOrder.hasUnpricedItems ? ' +' : ''}`}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                {hasValidWhatsApp ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#B50912] hover:bg-[#8B060D] text-white font-bold text-sm"
                  >
                    <MessageCircle className="w-4 h-4 text-[#F7C928]" />
                    <span>Share Order on WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#B50912] hover:bg-[#8B060D] text-white font-bold text-sm cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#F7C928]" /> : <Copy className="w-4 h-4 text-[#F7C928]" />}
                    <span>{copied ? 'Copied Order Summary' : 'Copy Order Summary'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                    onNavigate('/menu');
                  }}
                  className="w-full py-2.5 px-4 rounded-full bg-white border border-[#171313]/15 text-[#171313] font-semibold text-sm cursor-pointer"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-16 h-16 rounded-full bg-[#FFF8DD] text-[#B50912] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-[#171313]">Your cart is empty</h3>
              <p className="text-sm text-[#554D4D] mt-1 max-w-xs">
                Explore our steaming hot, crispy fried, paneer, and Kurkure momos and add your favourites.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('/menu');
                }}
                className="mt-5 px-6 py-2.5 rounded-full gold-gradient text-[#171313] font-bold text-sm hover:brightness-105 transition-all cursor-pointer"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#171313]">Selected Items</span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-[#B50912] hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <ul className="space-y-3">
                {cart.map(({ item, quantity }) => {
                  const unit = getUnitPrice(item);
                  return (
                    <li
                      key={item.id}
                      className="flex gap-3 p-3 rounded-xl bg-[#FAF7F5] border border-[#171313]/8"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#171313]">
                        <FoodImage
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#171313] leading-snug truncate">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#7A6B6B] hover:text-[#B50912] p-0.5 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#554D4D] mt-0.5">
                          {unit !== null
                            ? `₹${unit} × ${quantity} = ₹${unit * quantity}`
                            : 'Price confirmed on order'}
                        </p>

                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-7 h-7 rounded-md bg-white border border-[#171313]/15 text-[#171313] hover:border-[#B50912] hover:text-[#B50912] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold text-[#171313] w-5 text-center tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-7 h-7 rounded-md bg-[#B50912] text-white hover:bg-[#8B060D] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-4 border-t border-[#171313]/10 space-y-3">
                <h3 className="text-sm font-bold text-[#171313]">Order Details</h3>

                <div className="grid grid-cols-2 gap-2">
                  {(['Takeaway / Pickup', 'Local Delivery'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        orderType === type
                          ? 'bg-[#B50912] text-white border-[#B50912]'
                          : 'bg-white text-[#241E1E] border-[#171313]/15 hover:border-[#B50912]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div>
                  <label htmlFor="cart-name" className="block text-xs font-medium text-[#554D4D] mb-1">
                    Your Name
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2 rounded-lg border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/40 focus:border-[#B50912]"
                  />
                </div>

                <div>
                  <label htmlFor="cart-phone" className="block text-xs font-medium text-[#554D4D] mb-1">
                    Mobile Number (for confirmation)
                  </label>
                  <input
                    id="cart-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 rounded-lg border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/40 focus:border-[#B50912]"
                  />
                </div>

                {orderType === 'Local Delivery' && (
                  <div>
                    <label htmlFor="cart-address" className="block text-xs font-medium text-[#554D4D] mb-1">
                      Delivery Area / Address Note
                    </label>
                    <input
                      id="cart-address"
                      type="text"
                      value={addressNote}
                      onChange={(e) => setAddressNote(e.target.value)}
                      placeholder="Near City Centre, Dhanbad..."
                      className="w-full px-3 py-2 rounded-lg border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/40 focus:border-[#B50912]"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="cart-note" className="block text-xs font-medium text-[#554D4D] mb-1">
                    Spice / Chutney Note (optional)
                  </label>
                  <textarea
                    id="cart-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Extra spicy red chutney, less oil..."
                    className="w-full px-3 py-2 rounded-lg border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/40 focus:border-[#B50912] resize-none"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {!confirmedOrder && cart.length > 0 && (
          <div className="p-5 border-t border-[#171313]/10 bg-[#FAF7F5] space-y-2.5">
            {orderError && (
              <p className="text-xs text-[#B50912] bg-[#B50912]/10 border border-[#B50912]/25 rounded-lg px-3 py-2 font-medium">
                {orderError}
              </p>
            )}

            <div className="flex items-center justify-between text-sm pb-1">
              <span className="text-[#554D4D] font-medium">
                {hasUnpricedItems ? 'Estimated Subtotal' : 'Order Total'}
              </span>
              <span className="text-lg font-extrabold text-[#171313] tabular-nums">
                {hasUnpricedItems && subtotal === 0
                  ? 'Confirmed on Order'
                  : `₹${subtotal}${hasUnpricedItems ? ' +' : ''}`}
              </span>
            </div>

            <button
              type="button"
              disabled={placing}
              onClick={() => handlePlaceOrder('website')}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-full bg-[#B50912] hover:bg-[#8B060D] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
            >
              {placing ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#F7C928]" aria-hidden="true" />
              ) : (
                <ShoppingBag className="w-4 h-4 text-[#F7C928]" aria-hidden="true" />
              )}
              <span>{placing ? 'Placing Order...' : 'Place Order Now'}</span>
            </button>

            {hasValidWhatsApp ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onNotify('Opening WhatsApp with your order summary.')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full gold-gradient text-[#171313] font-bold text-sm hover:brightness-105 transition-all"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send on WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleCopy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-white border border-[#171313]/15 hover:border-[#B50912] text-[#171313] font-semibold text-sm transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-[#B50912]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Order Summary Copied' : 'Copy Order Summary'}</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
