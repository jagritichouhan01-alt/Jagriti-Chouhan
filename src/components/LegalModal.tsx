import React from 'react';
import { X } from 'lucide-react';

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  businessName: string;
  addressLine: string;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  type,
  businessName,
  addressLine,
  onClose,
}) => {
  if (!type) return null;

  const isPrivacy = type === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
    >
      <div className="fixed inset-0 bg-[#171313]/70 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#171313] text-white flex items-center justify-between border-b-2 border-[#F7C928]">
          <h2 className="text-lg font-extrabold">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-3 text-sm text-[#241E1E] leading-relaxed max-h-[65vh] overflow-y-auto">
          {isPrivacy ? (
            <>
              <p>
                <strong>{businessName}</strong> respects your privacy. Shopping cart selections stay in your browser for convenience, while submitted orders and enquiries are sent securely to the outlet so our team can respond.
              </p>
              <p>
                When you choose to message us via WhatsApp or phone, your enquiry details are shared only through your chosen application to help fulfil your food order in {addressLine}.
              </p>
              <p>
                We do not sell, rent, or trade visitor contact information to third parties.
              </p>
            </>
          ) : (
            <>
              <p>
                Welcome to <strong>{businessName}</strong> ({addressLine}). All menu descriptions represent our freshly prepared offerings.
              </p>
              <p>
                Displayed prices, special offers, and opening hours are managed by the outlet and confirmed at the time of accepting your order.
              </p>
              <p>
                Orders placed for takeaway or local delivery are subject to daily fresh availability and kitchen preparation timelines.
              </p>
            </>
          )}
        </div>
        <div className="px-6 py-4 bg-[#FAF7F5] border-t border-[#171313]/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-[#B50912] text-white font-bold text-sm hover:bg-[#8B060D] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
