import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  Award,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/common/BrandLogo';

export interface FooterCollectionTarget {
  label: string;
  audience?: 'ALL' | 'WOMEN' | 'MEN' | 'UNISEX';
  occasion?: string;
  query?: string;
}

interface SiteFooterProps {
  onSelectCollection?: (target: FooterCollectionTarget) => void;
}

const COLLECTION_LINKS: FooterCollectionTarget[] = [
  { label: "Women's Heritage Sarees", audience: 'WOMEN', query: 'Saree' },
  { label: 'Bridal Couture & Lehengas', audience: 'WOMEN', occasion: 'Bridal' },
  { label: "Men's Royal Sherwanis", audience: 'MEN', query: 'Sherwani' },
  { label: 'Jodhpur Velvet Bandhgalas', audience: 'MEN', query: 'Bandhgala' },
  { label: 'Artisan Pashmina & Stoles', audience: 'UNISEX' },
];

const ATELIER_PILLARS = [
  { icon: Award, label: 'GI-Tagged & Silk Mark Certified' },
  { icon: Truck, label: 'Insured Pan-India Express Dispatch' },
  { icon: ShieldCheck, label: '7-Day Hassle-Free Doorstep Returns' },
  { icon: Sparkles, label: 'Complimentary Custom Tailoring' },
];

const PAYMENT_BADGES = [
  'Razorpay Verified',
  'UPI QR & VPA',
  'Visa / Mastercard',
  'NetBanking',
  'Cash on Delivery',
];

export const SiteFooter: React.FC<SiteFooterProps> = ({ onSelectCollection }) => {
  const { isAuthenticated } = useAuth();
  const [policyModal, setPolicyModal] = useState<'privacy' | 'shipping' | null>(null);

  const handleCollectionClick = (target: FooterCollectionTarget) => {
    if (onSelectCollection) {
      onSelectCollection(target);
      return;
    }
    const el = document.getElementById('product-catalog');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-gradient-to-b from-[#1a0a11] via-[#12060b] to-[#0a0407] text-stone-300 border-t border-amber-500/20 relative overflow-hidden">
      {/* Subtle Golden Ambient Top Glow */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

      {/* 1. Atelier Craft Promises Bar */}
      <div className="border-b border-white/10 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ATELIER_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.label}
                className="flex items-center gap-3 text-xs text-stone-200/90"
              >
                <span className="w-8 h-8 rounded-full bg-rose-950/80 border border-amber-400/30 flex items-center justify-center text-amber-300 flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="font-medium tracking-wide">{pillar.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Main Flagship Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Identity & Boutique Locations */}
        <div className="lg:col-span-5 space-y-5">
          <Link to="/" className="inline-flex items-center">
            <BrandLogo variant="dark" />
          </Link>

          <p className="text-xs text-stone-400 leading-relaxed max-w-md">
            Preserving centuries of Indian handloom artistry across Varanasi, Patan, Yeola,
            Kanchipuram, and Royal Rajputana—curated for bridal trousseaus and heirloom wardrobes.
          </p>

          <div className="space-y-2.5 pt-1 text-xs text-stone-300/90">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
              <span>
                Flagship Maison: The Heritage Courtyard, Mehrauli (New Delhi) &amp; Kala Ghoda
                (Mumbai)
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-amber-300 flex-shrink-0" />
              <span>Atelier &amp; Virtual Styling: Mon – Sun, 10:00 AM – 8:30 PM IST</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1">
              <a
                href="mailto:concierge@siyavastra.com"
                className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-rose-400" />
                <span>concierge@siyavastra.com</span>
              </a>
              <span className="inline-flex items-center gap-1.5 text-stone-300">
                <Phone className="w-3.5 h-3.5 text-rose-400" />
                <span>+91 11 4890 2200</span>
              </span>
            </div>
          </div>
        </div>

        {/* Women & Men Houses */}
        <div className="lg:col-span-3 space-y-4">
          <h4 className="font-serif font-bold text-white text-sm tracking-wide uppercase">
            Couture Houses
          </h4>
          <ul className="space-y-2.5 text-xs">
            {COLLECTION_LINKS.map((item) => (
              <li key={item.label}>
                {onSelectCollection ? (
                  <button
                    type="button"
                    onClick={() => handleCollectionClick(item)}
                    className="text-left text-stone-400 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ) : (
                  <Link
                    to={item.query ? `/?q=${encodeURIComponent(item.query)}` : '/'}
                    className="text-stone-400 hover:text-amber-300 transition-colors"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Client Concierge */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-serif font-bold text-white text-sm tracking-wide uppercase">
            Client Services
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link to="/heritage" className="text-amber-300 hover:text-amber-200 font-semibold transition-colors">
                Weaves of India (By State)
              </Link>
            </li>
            <li>
              <Link to="/orders" className="text-stone-400 hover:text-amber-300 transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="text-stone-400 hover:text-amber-300 transition-colors">
                Saved Privé Wishlist
              </Link>
            </li>
            <li>
              <Link to="/support" className="text-stone-400 hover:text-amber-300 transition-colors">
                Stylist &amp; Care Support
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPolicyModal('shipping')}
                className="text-left text-stone-400 hover:text-amber-300 transition-colors cursor-pointer"
              >
                Shipping &amp; 7-Day Returns
              </button>
            </li>
            <li>
              <Link to="/cart" className="text-stone-400 hover:text-amber-300 transition-colors">
                View Shopping Bag
              </Link>
            </li>
          </ul>
        </div>

        {/* Member Access & Governance */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-serif font-bold text-white text-sm tracking-wide uppercase">
            Privé Circle
          </h4>
          <ul className="space-y-2.5 text-xs">
            {isAuthenticated ? (
              <>
                <li>
                  <Link
                    to="/dashboard"
                    className="text-stone-400 hover:text-amber-300 transition-colors"
                  >
                    Member Portal
                  </Link>
                </li>
                <li>
                  <Link
                    to="/change-password"
                    className="text-stone-400 hover:text-amber-300 transition-colors"
                  >
                    Security Settings
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    to="/login"
                    className="text-stone-400 hover:text-amber-300 transition-colors"
                  >
                    Member Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="text-stone-400 hover:text-amber-300 transition-colors"
                  >
                    Join Privé Circle
                  </Link>
                </li>
                <li>
                  <Link
                    to="/forgot-password"
                    className="text-stone-400 hover:text-amber-300 transition-colors"
                  >
                    Reset Access
                  </Link>
                </li>
              </>
            )}
            <li>
              <button
                type="button"
                onClick={() => setPolicyModal('privacy')}
                className="text-left text-stone-400 hover:text-amber-300 transition-colors cursor-pointer"
              >
                Privacy &amp; Craft Charter
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('sv:open-pwa-install'))}
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download App (Android / iOS)</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 text-amber-300/90 hover:text-amber-200 font-semibold pt-1 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Back to Top</span>
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Accepted Payments & Legal Security Band */}
      <div className="border-t border-white/10 bg-black/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="text-[11px] text-stone-400 text-center lg:text-left">
            &copy; {new Date().getFullYear()} Siya Vastra Couture Private Limited. All rights
            reserved. Handcrafted in India.
          </div>

          {/* Luxury Dark-Mode Payment Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
              <CreditCard className="w-3.5 h-3.5 text-amber-300" />
              <span>Secure Payments:</span>
            </span>
            {PAYMENT_BADGES.map((badge) => (
              <span
                key={badge}
                className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-semibold text-stone-200"
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300/90 font-medium">
            <Lock className="w-3.5 h-3.5" />
            <span>256-Bit SSL &amp; GST Compliant</span>
          </div>
        </div>
      </div>

      {/* Concise Policy Info Dialog */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="bg-white text-slate-800 rounded-3xl max-w-md w-full p-6 border border-rose-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
              <h3 className="text-lg font-serif font-bold text-slate-900">
                {policyModal === 'shipping'
                  ? 'Insured Express Shipping & 7-Day Returns'
                  : 'Privacy & Silk Mark Authenticity Charter'}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="text-xs font-bold text-slate-500 hover:text-[#881337] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
              {policyModal === 'shipping' ? (
                <>
                  <p className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Complimentary white-glove insured express dispatch across India on orders over
                      ₹5,000 (2–4 business days for ready heirloom stock).
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Unworn couture garments with original Silk Mark tags qualify for hassle-free
                      7-day doorstep return pickup.
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <p className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Every Siya Vastra silk creation undergoes Silk Mark purity verification and
                      fair-wage artisan ledger certification.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Payments are processed over encrypted Razorpay &amp; Cashfree gateways—card or
                      UPI credentials are never stored on atelier servers.
                    </span>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
