import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  MessageCircle,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import type { EnquiryRecord, OrderRecord, OrderStatus, ReviewRecord } from '../../../types/cms';
import { cmsApi } from '../../../services/cmsApi';

const ORDER_STATUSES: OrderStatus[] = [
  'new',
  'pending',
  'confirmed',
  'preparing',
  'completed',
  'cancelled',
];

export const OrdersManagerTab: React.FC<{
  orders: OrderRecord[];
  whatsapp: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}> = ({ orders, whatsapp, onRefresh, onNotify }) => {
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const filtered =
    filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const sanitizedWa = whatsapp.replace(/\D/g, '');

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {(['all', ...ORDER_STATUSES] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
              filter === st
                ? 'bg-[#B50912] text-white'
                : 'bg-white text-[#241E1E] border border-[#171313]/12'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#171313]/10 p-12 text-center text-sm text-[#554D4D]">
          No {filter === 'all' ? '' : filter + ' '}orders yet. New customer orders placed through the cart will appear here automatically with status “New”.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((ord) => (
            <div
              key={ord.id}
              className="bg-white rounded-2xl border border-[#171313]/10 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#B50912] tabular-nums">
                    {ord.orderNumber} · {ord.orderType} · {new Date(ord.createdAt).toLocaleString()}
                  </p>
                  <h4 className="text-base font-extrabold text-[#171313]">
                    {ord.customerName} {ord.customerPhone ? `(${ord.customerPhone})` : ''}
                  </h4>
                  {ord.addressNote && (
                    <p className="text-xs text-[#554D4D] mt-0.5">Address: {ord.addressNote}</p>
                  )}
                  {ord.specialNote && (
                    <p className="text-xs text-[#554D4D]">Note: {ord.specialNote}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={ord.status}
                    onChange={async (e) => {
                      await cmsApi.updateOrderStatus(ord.id, e.target.value as OrderStatus);
                      await onRefresh();
                      onNotify(`${ord.orderNumber} marked as ${e.target.value}.`);
                    }}
                    aria-label="Update order status"
                    className="px-3 py-2 rounded-xl border border-[#171313]/15 text-xs font-bold bg-[#FFF9EF] capitalize"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {sanitizedWa.length >= 10 && ord.customerPhone && (
                    <a
                      href={`https://wa.me/${ord.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${ord.customerName}, your Rajveer Momos order ${ord.orderNumber} status is: ${ord.status}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-[#B50912] text-[#F7C928]"
                      title="Message customer on WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              <ul className="text-xs text-[#241E1E] border-t border-[#171313]/8 pt-3 space-y-1">
                {ord.items.map((it, idx) => (
                  <li key={`${ord.id}-${idx}`} className="flex justify-between tabular-nums">
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span>
                      {it.unitPrice !== null ? `₹${it.unitPrice * it.quantity}` : 'Price to confirm'}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between text-sm font-extrabold text-[#171313] border-t border-[#171313]/8 pt-2 tabular-nums">
                <span>Total</span>
                <span>
                  {ord.hasUnpricedItems && ord.totalAmount === 0
                    ? 'Confirmed with customer'
                    : `₹${ord.totalAmount}${ord.hasUnpricedItems ? ' +' : ''}`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const EnquiriesManagerTab: React.FC<{
  enquiries: EnquiryRecord[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}> = ({ enquiries, onRefresh, onNotify }) => {
  if (enquiries.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#171313]/10 p-12 text-center text-sm text-[#554D4D]">
        No customer enquiries yet. Submissions from the website contact form will be saved here.
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {enquiries.map((enq) => (
        <div
          key={enq.id}
          className="bg-white rounded-2xl border border-[#171313]/10 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#B50912]">
              {enq.status.toUpperCase()} · {new Date(enq.createdAt).toLocaleString()}
            </p>
            <h4 className="text-base font-extrabold text-[#171313]">{enq.name}</h4>
            <p className="text-xs text-[#554D4D]">
              {enq.mobile}
              {enq.email ? ` · ${enq.email}` : ''}
            </p>
            <p className="text-sm text-[#241E1E] pt-1">{enq.message}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                await cmsApi.updateEnquiryStatus(
                  enq.id,
                  enq.status === 'resolved' ? 'read' : 'resolved'
                );
                await onRefresh();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFF9EF] border border-[#171313]/15 text-xs font-bold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#B50912]" />
              {enq.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await cmsApi.deleteEnquiry(enq.id);
                await onRefresh();
                onNotify('Enquiry deleted.');
              }}
              aria-label="Delete enquiry"
              className="p-2 rounded-lg border border-[#171313]/15 text-[#B50912] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export const ReviewsManagerTab: React.FC<{
  reviews: ReviewRecord[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}> = ({ reviews, onRefresh, onNotify }) => {
  const [name, setName] = useState('');
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(5);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !feedback.trim()) return;
    try {
      await cmsApi.createReview({
        customerName: name.trim(),
        feedback: feedback.trim(),
        rating,
        approved: false,
      });
      setName('');
      setFeedback('');
      await onRefresh();
      onNotify('Review added as pending. Click Approve to display it publicly.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save review.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-[#171313]/10 p-6 space-y-3"
      >
        <h3 className="text-base font-extrabold text-[#171313]">Add Verified Customer Review</h3>
        <p className="text-xs text-[#554D4D]">
          Only publish real feedback received from customers. Reviews remain hidden until approved.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Customer Name"
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm bg-white"
          >
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>
                {s} Stars
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={2}
          required
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Verified customer feedback..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#171313]/15 text-sm resize-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B50912] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#F7C928]" />
          Add Review
        </button>
      </form>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#171313]/10 p-10 text-center text-sm text-[#554D4D]">
          No customer reviews added yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-2xl border border-[#171313]/10 p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-[#D4A106] fill-[#F7C928]" />
                    ))}
                  </div>
                  <h4 className="text-sm font-extrabold text-[#171313]">{rev.customerName}</h4>
                  <p className="text-sm text-[#241E1E] mt-1">“{rev.feedback}”</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await cmsApi.updateReview(rev.id, { approved: !rev.approved });
                      await onRefresh();
                      onNotify(rev.approved ? 'Review hidden.' : 'Review approved for public site.');
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      rev.approved
                        ? 'bg-[#B50912] text-white'
                        : 'bg-[#FFF9EF] border border-[#171313]/15 text-[#171313]'
                    }`}
                  >
                    {rev.approved ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {rev.approved ? 'Published' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await cmsApi.deleteReview(rev.id);
                      await onRefresh();
                    }}
                    className="p-1.5 rounded-lg border border-[#171313]/15 text-[#B50912] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <input
                type="text"
                defaultValue={rev.verifiedReply}
                onBlur={async (e) => {
                  if (e.target.value !== rev.verifiedReply) {
                    await cmsApi.updateReview(rev.id, { verifiedReply: e.target.value });
                    await onRefresh();
                    onNotify('Business reply saved.');
                  }
                }}
                placeholder="Add a verified business reply (saves on blur)..."
                className="w-full px-3 py-2 rounded-xl border border-[#171313]/12 text-xs bg-[#FFF9EF]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
