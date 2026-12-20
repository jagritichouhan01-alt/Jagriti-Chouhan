import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { BusinessSettings } from '../types/cms';
import { cmsApi } from '../services/cmsApi';
import { formatWhatsAppNumber, safeHref } from '../utils/safeUrl';

interface ContactSectionProps {
  settings: BusinessSettings;
  title?: string;
  subtitle?: string;
  body?: string;
  onNavigate: (to: string) => void;
  onNotify: (msg: string) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  settings,
  title = 'Visit Rajveer Momos',
  subtitle = 'Get In Touch',
  body = 'We look forward to serving you fresh, steaming momos in City Centre, Dhanbad.',
  onNavigate,
  onNotify,
}) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!/^[0-9+\-\s]{10,15}$/.test(mobile.trim())) {
      nextErrors.mobile = 'Please enter a valid 10-digit mobile number.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 5) {
      nextErrors.message = 'Please enter a brief message or order enquiry.';
    }

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await cmsApi.submitEnquiry({
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      onNotify('Thank you! Your enquiry has been sent to Rajveer Momos.');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not send enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const sanitizedWhatsApp = formatWhatsAppNumber(settings.whatsapp);
  const hasValidWhatsApp = sanitizedWhatsApp.length >= 10;
  const enquiryText = `Hello ${settings.businessName},\nName: ${name}\nMobile: ${mobile}\nEmail: ${email || 'N/A'}\nMessage: ${message}`;
  const whatsappHref = hasValidWhatsApp
    ? `https://wa.me/${sanitizedWhatsApp}?text=${encodeURIComponent(enquiryText)}`
    : '';

  const handleCopyEnquiryFallback = () => {
    navigator.clipboard?.writeText(enquiryText).catch(() => {});
    onNotify('Enquiry copied! Add your WhatsApp number in the Admin Panel to chat directly.');
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#FAF7F5] border-t border-[#171313]/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-sm font-semibold text-[#B50912] mb-2">{subtitle}</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171313] tracking-tight">
              {title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#554D4D]">{body}</p>
          </div>

          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#B50912]/30 text-sm font-semibold text-[#B50912] hover:bg-[#B50912] hover:text-white transition-colors whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Manage in Admin</span>
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Business Details + Stylized Location Map Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white border border-[#171313]/10 p-6 shadow-sm space-y-4">
              <div className="pb-4 border-b border-[#171313]/8">
                <h3 className="text-xl font-extrabold text-[#171313]">{settings.businessName}</h3>
                <p
                  className="text-sm font-semibold text-[#B50912]"
                  style={{ fontFamily: 'var(--font-hindi)' }}
                >
                  {settings.hindiName} · 100% शुद्ध एवं ताज़ा
                </p>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#FFF8DD] text-[#B50912] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#554D4D]">Owner / Founder</p>
                    <p className="font-bold text-[#171313]">
                      {settings.ownerName} ({settings.ownerHindiName})
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#FFF8DD] text-[#B50912] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#554D4D]">Location</p>
                    <p className="font-bold text-[#171313]">{settings.addressLine}</p>
                  </div>
                </div>

                {settings.phone && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#FFF8DD] text-[#B50912] flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#554D4D]">Phone Number</p>
                      <a
                        href={safeHref(`tel:${settings.phone}`, '#contact')}
                        className="font-bold text-[#171313] hover:text-[#B50912]"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                )}

                {settings.whatsapp && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#FFF8DD] text-[#B50912] flex items-center justify-center shrink-0">
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#554D4D]">WhatsApp Number</p>
                      <a
                        href={
                          hasValidWhatsApp
                            ? `https://wa.me/${sanitizedWhatsApp}`
                            : '#contact'
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#171313] hover:text-[#B50912]"
                      >
                        {settings.whatsapp}
                      </a>
                    </div>
                  </div>
                )}

                {settings.email && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#FFF8DD] text-[#B50912] flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#554D4D]">Business Email</p>
                      <a
                        href={safeHref(`mailto:${settings.email}`, '#contact')}
                        className="font-bold text-[#171313] hover:text-[#B50912] break-all"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#FFF8DD] text-[#B50912] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#554D4D]">Opening Hours</p>
                    <p className="font-semibold text-[#241E1E]">{settings.hoursNote}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#171313]/12 bg-[#171313] text-white shadow-sm">
              <div className="relative p-6 sm:p-7 overflow-hidden">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 180"
                  className="absolute inset-0 w-full h-full object-cover opacity-20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M0 45 L400 45 M0 90 L400 90 M0 135 L400 135" stroke="#F7C928" strokeWidth="1" />
                  <path d="M80 0 L80 180 M160 0 L160 180 M240 0 L240 180 M320 0 L320 180" stroke="#F7C928" strokeWidth="1" />
                  <path d="M0 150 Q140 60 220 95 T400 40" stroke="#B50912" strokeWidth="4" fill="none" />
                  <circle cx="200" cy="90" r="36" stroke="#F7C928" strokeWidth="2" fill="none" strokeDasharray="6 4" />
                </svg>
                <div className="relative flex flex-col items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#B50912] ring-2 ring-[#F7C928] flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-[#F7C928]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#F7C928]">Find Us Here</p>
                    <h3 className="text-lg font-extrabold text-white">City Centre, Dhanbad</h3>
                    <p className="text-sm text-white/80">Jharkhand, India</p>
                  </div>
                  <a
                    href={safeHref(
                      settings.mapsUrl,
                      'https://www.google.com/maps/search/?api=1&query=City+Centre+Dhanbad+Jharkhand+India'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full gold-gradient text-[#171313] font-bold text-sm hover:brightness-105 transition-all"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white border border-[#171313]/10 p-6 sm:p-8 shadow-sm">
              <h3 className="text-2xl font-extrabold text-[#171313]">Send Us a Message</h3>
              <p className="text-sm text-[#554D4D] mt-1">
                Have a question, party platter request, or feedback? Your message goes straight to our team.
              </p>

              {submitted ? (
                <div className="mt-8 rounded-2xl bg-[#FFF8DD] border border-[#F7C928]/70 p-6 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#B50912] mx-auto" aria-hidden="true" />
                  <h4 className="text-xl font-bold text-[#171313]">
                    Thank you, {name}!
                  </h4>
                  <p className="text-sm text-[#241E1E] max-w-md mx-auto">
                    Your enquiry has been saved for {settings.ownerName} in the Admin Dashboard. You can also message us directly on WhatsApp below.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    {hasValidWhatsApp ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B50912] text-white font-bold text-sm hover:bg-[#8B060D]"
                      >
                        <MessageCircle className="w-4 h-4 text-[#F7C928]" />
                        Send on WhatsApp
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCopyEnquiryFallback}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B50912] text-white font-bold text-sm hover:bg-[#8B060D] cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 text-[#F7C928]" />
                        Copy for WhatsApp
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setMobile('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="px-5 py-2.5 rounded-full bg-white border border-[#171313]/15 text-sm font-semibold text-[#171313] cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={validateAndSubmit} noValidate className="mt-6 space-y-4">
                  {submitError && (
                    <div className="rounded-xl bg-[#B50912]/10 border border-[#B50912]/30 px-4 py-3 text-sm text-[#B50912] font-medium">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-semibold text-[#171313] mb-1.5">
                        Customer Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className={`w-full px-4 py-3 rounded-xl border text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 ${
                          errors.name ? 'border-[#B50912]' : 'border-[#171313]/15 focus:border-[#B50912]'
                        }`}
                      />
                      {errors.name && (
                        <p className="text-xs text-[#B50912] mt-1 font-medium">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-mobile" className="block text-sm font-semibold text-[#171313] mb-1.5">
                        Mobile Number *
                      </label>
                      <input
                        id="contact-mobile"
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="10-digit mobile number"
                        className={`w-full px-4 py-3 rounded-xl border text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 ${
                          errors.mobile ? 'border-[#B50912]' : 'border-[#171313]/15 focus:border-[#B50912]'
                        }`}
                      />
                      {errors.mobile && (
                        <p className="text-xs text-[#B50912] mt-1 font-medium">{errors.mobile}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-semibold text-[#171313] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="yourname@example.com (optional)"
                      className={`w-full px-4 py-3 rounded-xl border text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 ${
                        errors.email ? 'border-[#B50912]' : 'border-[#171313]/15 focus:border-[#B50912]'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-[#B50912] mt-1 font-medium">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-semibold text-[#171313] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your order enquiry, platter requirement, or question..."
                      className={`w-full px-4 py-3 rounded-xl border text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 resize-none ${
                        errors.message ? 'border-[#B50912]' : 'border-[#171313]/15 focus:border-[#B50912]'
                      }`}
                    />
                    {errors.message && (
                      <p className="text-xs text-[#B50912] mt-1 font-medium">{errors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#B50912] hover:bg-[#8B060D] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#F7C928]" aria-hidden="true" />
                    ) : (
                      <Send className="w-4 h-4 text-[#F7C928]" aria-hidden="true" />
                    )}
                    <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
