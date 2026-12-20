import React from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Globe,
  Images,
  MessageSquareText,
  PackageCheck,
  PackageX,
  Plus,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import type { AdminStatePayload } from '../../../types/cms';

interface OverviewTabProps {
  state: AdminStatePayload;
  onJump: (tab: string) => void;
  onViewSite: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ state, onJump, onViewSite }) => {
  const { stats, orders, activityLog } = state;

  const kpis = [
    { label: 'Total Website Pages', value: stats.totalPages, icon: FileText, tab: 'pages' },
    { label: 'Total Menu Products', value: stats.totalProducts, icon: UtensilsCrossed, tab: 'menu' },
    { label: 'Active Products', value: stats.activeProducts, icon: PackageCheck, tab: 'menu' },
    { label: 'Out of Stock', value: stats.outOfStockProducts, icon: PackageX, tab: 'menu' },
    { label: 'Gallery Media Items', value: stats.totalGalleryImages, icon: Images, tab: 'gallery' },
    { label: 'New Orders', value: stats.newOrders, icon: ShoppingBag, tab: 'orders' },
    { label: 'Pending / Active Orders', value: stats.pendingOrders, icon: Clock, tab: 'orders' },
    { label: 'Completed Orders', value: stats.completedOrders, icon: CheckCircle2, tab: 'orders' },
    { label: 'Customer Enquiries', value: stats.customerEnquiries, icon: MessageSquareText, tab: 'enquiries' },
  ];

  const maxOrderCount = Math.max(1, ...stats.monthlyOrders.map((m) => m.count));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl royal-hero-bg text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-semibold text-[#F7C928]">
            Rajveer Momos · Super Admin Dashboard
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome to Rajveer Momos Admin Dashboard!
          </h2>
          <p className="text-sm text-white/85 mt-1">
            All metrics below come directly from your live database records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onJump('menu')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full gold-gradient text-[#171313] font-extrabold text-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Dish
          </button>
          <button
            type="button"
            onClick={onViewSite}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-xs cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#F7C928]" />
            View Live Site
          </button>
        </div>
      </div>

      {/* Real Database KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onJump(kpi.tab)}
              className="text-left rounded-2xl bg-white border border-[#171313]/10 p-5 hover:border-[#B50912]/45 hover:shadow-md transition-all flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <p className="text-xs font-medium text-[#554D4D]">{kpi.label}</p>
                <p className="text-3xl font-extrabold text-[#171313] mt-1 tabular-nums">
                  {kpi.value}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#FFF9EF] border border-[#F7C928]/50 text-[#B50912] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Monthly Orders Chart + Quick Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#171313]/10 p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-extrabold text-[#171313]">Monthly Order Volume</h3>
              <p className="text-xs text-[#554D4D]">Last 6 months from stored order records</p>
            </div>
            <ClipboardList className="w-5 h-5 text-[#B50912]" aria-hidden="true" />
          </div>

          <div className="h-52 flex items-end justify-between gap-3 pt-4 border-b border-[#171313]/10">
            {stats.monthlyOrders.map((point) => {
              const heightPct = Math.round((point.count / maxOrderCount) * 100);
              return (
                <div key={point.month} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                  <span className="text-xs font-bold text-[#171313] tabular-nums">{point.count}</span>
                  <div className="w-full max-w-[48px] bg-[#FFF9EF] rounded-t-lg overflow-hidden flex items-end h-[135px]">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#B50912] to-[#F7C928] transition-all duration-300"
                      style={{ height: `${Math.max(point.count > 0 ? 12 : 4, heightPct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#554D4D] pb-2 whitespace-nowrap">
                    {point.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-[#171313] text-white p-6 space-y-4">
          <h3 className="text-base font-extrabold text-[#F7C928]">Quick Actions &amp; Status</h3>
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/75">Public Website</span>
              <span className="font-bold text-[#F7C928]">Published</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/75">Pages Connected</span>
              <span className="font-bold tabular-nums">{stats.totalPages} / 4</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/75">WhatsApp Configured</span>
              <span className="font-bold text-[#F7C928]">
                {state.settings.whatsapp ? 'Yes' : 'Pending Setup'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            {[
              { label: 'Edit Pages', tab: 'pages' },
              { label: 'Design Theme', tab: 'design' },
              { label: 'Media Library', tab: 'media' },
              { label: 'SEO Settings', tab: 'seo' },
            ].map((btn) => (
              <button
                key={btn.tab}
                type="button"
                onClick={() => onJump(btn.tab)}
                className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-[#B50912] text-xs font-bold text-white transition-colors cursor-pointer"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#171313]/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold text-[#171313]">Recent Orders</h3>
            <button
              type="button"
              onClick={() => onJump('orders')}
              className="text-xs font-bold text-[#B50912] hover:underline cursor-pointer"
            >
              Manage Orders
            </button>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-[#554D4D] py-8 text-center">
              No orders received yet. Customer orders submitted from your Menu Cart will appear here automatically.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-[#554D4D] border-b border-[#171313]/10">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Order</th>
                    <th className="py-2 pr-3 font-semibold">Customer</th>
                    <th className="py-2 pr-3 font-semibold">Total</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#171313]/8">
                  {orders.slice(0, 6).map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#171313] tabular-nums">
                        {ord.orderNumber}
                      </td>
                      <td className="py-2.5 pr-3 text-[#241E1E]">{ord.customerName}</td>
                      <td className="py-2.5 pr-3 tabular-nums text-[#241E1E]">
                        {ord.hasUnpricedItems && ord.totalAmount === 0
                          ? 'To confirm'
                          : `₹${ord.totalAmount}${ord.hasUnpricedItems ? '+' : ''}`}
                      </td>
                      <td className="py-2.5 capitalize font-semibold text-[#B50912]">
                        {ord.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#171313]/10 p-6">
          <h3 className="text-base font-extrabold text-[#171313] mb-4">Recent Activity</h3>
          <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {activityLog.slice(0, 10).map((entry) => (
              <li
                key={entry.id}
                className="text-xs pb-3 border-b border-[#171313]/8 last:border-0 last:pb-0"
              >
                <p className="font-semibold text-[#171313]">{entry.action}</p>
                <p className="text-[#554D4D] mt-0.5">
                  {entry.actor} · {entry.target} · {new Date(entry.timestamp).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
