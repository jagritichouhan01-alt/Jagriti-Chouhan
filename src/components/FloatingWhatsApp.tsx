import React, { useState } from 'react';
import { MessageCircle, ShoppingBag, X } from 'lucide-react';
import type { BusinessSettings } from '../types/cms';
import { formatWhatsAppNumber } from '../utils/safeUrl';

interface FloatingWhatsAppProps {
  settings: BusinessSettings;
  cartCount: number;
  onOrderNow: () => void;
  onNavigate: (to: string) => void;
  modalOpen: boolean;
  onCloseModal: () => void;
  onOpenModal: () => void;
  onNotify: (msg: string) => void;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({
  settings,
  cartCount,
  onOrderNow,
  onNavigate,
  modalOpen,
  onCloseModal,
  onOpenModal,
  onNotify,
}) => {
  const [enquiryText, setEnquiryText] = useState(
    `Namaste ${settings.businessName}! I would like to order fresh momos / ask about today's menu.`
  );

  const sanitizedWhatsApp = formatWhatsAppNumber(settings.whatsapp);
  const hasValidWhatsApp = sanitizedWhatsApp.length >= 10;
  const whatsappHref = hasValidWhatsApp
    ? `https://wa.me/${sanitizedWhatsApp}?text=${encodeURIComponent(enquiryText)}`
    : '';

  const handleUnconfiguredWhatsApp = () => {
    navigator.clipboard?.writeText(enquiryText).catch(() => {});
    onNotify('Message copied! Add your WhatsApp number in the Admin Panel to enable direct chat.');
    onCloseModal();
    onNavigate('/admin');
  };

  return (
    <>
      <button
        type="button"
        onClick={onOpenModal}
        aria-label="Order or enquire on WhatsApp"
        className="hidden sm:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 pl-4 pr-5 py-3.5 rounded-full bg-[#B50912] hover:bg-[#8B060D] text-white font-bold text-sm shadow-xl shadow-[#171313]/35 ring-2 ring-[#F7C928] transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
      >
        <MessageCircle className="w-5 h-5 text-[#F7C928]" aria-hidden="true" />
        <span>WhatsApp Order</span>
      </button>

      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#171313] border-t-2 border-[#F7C928] px-3 py-2 flex items-center gap-2 shadow-2xl">
        <button
          type="button"
          onClick={onOpenModal}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#B50912] text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="WhatsApp Enquiry"
        >
          <MessageCircle className="w-4 h-4 text-[#F7C928]" aria-hidden="true" />
          <span>WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={onOrderNow}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full gold-gradient text-[#171313] font-extrabold text-xs whitespace-nowrap cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span>Order Now{cartCount > 0 ? ` (${cartCount})` : ''}</span>
        </button>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp Ordering and Enquiry"
        >
          <div className="fixed inset-0 bg-[#171313]/70 backdrop-blur-[2px]" onClick={onCloseModal} />
          <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#B50912] text-white flex items-center justify-between border-b-2 border-[#F7C928]">
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-5 h-5 text-[#F7C928]" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-extrabold leading-none">WhatsApp Order</h2>
                  <p className="text-xs text-[#FFE875] mt-0.5">Direct chat &amp; quick enquiry</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Close WhatsApp modal"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {!hasValidWhatsApp && (
                <p className="text-xs text-[#241E1E] bg-[#FFF8DD] border border-[#F7C928]/70 rounded-xl p-3">
                  Owner setup: Enter your real WhatsApp number in{' '}
                  <a
                    href="/admin"
                    onClick={(e) => {
                      e.preventDefault();
                      onCloseModal();
                      onNavigate('/admin');
                    }}
                    className="font-bold text-[#B50912] underline"
                  >
                    Admin Panel → Business Settings
                  </a>{' '}
                  so customers open your chat directly.
                </p>
              )}

              <div>
                <label htmlFor="wa-msg" className="block text-xs font-bold text-[#171313] mb-1.5">
                  Your Message / Order Enquiry
                </label>
                <textarea
                  id="wa-msg"
                  rows={4}
                  value={enquiryText}
                  onChange={(e) => setEnquiryText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/40 resize-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                {hasValidWhatsApp ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onCloseModal}
                    className="w-full inline-flex items-center justify-center py-3 rounded-full gold-gradient text-[#171313] font-extrabold text-sm hover:brightness-105"
                  >
                    Continue to WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleUnconfiguredWhatsApp}
                    className="w-full py-3 rounded-full gold-gradient text-[#171313] font-extrabold text-sm hover:brightness-105 cursor-pointer"
                  >
                    Copy Message &amp; Open Admin
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onCloseModal();
                    onOrderNow();
                  }}
                  className="w-full py-2.5 rounded-full bg-[#FAF7F5] border border-[#171313]/15 text-[#171313] font-semibold text-xs hover:border-[#B50912] cursor-pointer"
                >
                  Open Menu &amp; Cart Instead
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
