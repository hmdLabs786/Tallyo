import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ClipboardCheck,
  Flame,
  Info,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { Badge } from '../../components/ui';
import { useAuth } from '../../context';
import type { UserRole } from '../../types';

const ROLE_OPTIONS: {
  role: UserRole;
  title: string;
  userPreview: string;
  description: string;
  icon: typeof ShieldCheck;
  badge: string;
  accent: string;
}[] = [
  {
    role: 'admin',
    title: 'Admin (Owner)',
    userPreview: 'Hamza Tariq • Gulshan-e-Iqbal Hub',
    description:
      'Full access to Brand Overview, POS Register, Menu & Recipes, Stock, Staff, Reports, and Brand Settings.',
    icon: ShieldCheck,
    badge: 'Full Access',
    accent: 'bg-gradient-to-br from-[#FF6B4A] to-[#FF8E53]',
  },
  {
    role: 'manager',
    title: 'Manager (Branch & Stock)',
    userPreview: 'Hira Siddiqui • Gulshan-e-Iqbal Hub',
    description:
      'Manage Kitchen Queue, Menu & Recipes, Inventory Restocking, and Sales Reports.',
    icon: ClipboardCheck,
    badge: 'Operations',
    accent: 'bg-gradient-to-br from-[#16A34A] to-emerald-600',
  },
  {
    role: 'cashier',
    title: 'Cashier (Front of House POS)',
    userPreview: 'Saad Ahmed • Morning Shift',
    description:
      'Lands directly on the POS Register for fast order taking, Raast/Cash checkout, and thermal receipts.',
    icon: ShoppingBag,
    badge: 'POS Operator',
    accent: 'bg-gradient-to-br from-[#D97706] to-amber-600',
  },
];

export function LoginPage() {
  const { loginDemo } = useAuth();
  const navigate = useNavigate();
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);

  const handleSelectRole = async (role: UserRole) => {
    setLoadingRole(role);
    try {
      await loginDemo(role);
      navigate(role === 'cashier' ? '/pos' : '/dashboard');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF8F6]">
      {/* Left Sunlit Coral-Peach Brand Showcase */}
      <div className="relative lg:w-[45%] bg-gradient-to-br from-[#FFF5F2] via-[#FAF8F6] to-[#FFF0EA] border-b lg:border-b-0 lg:border-r border-[#F1EDE8] p-8 lg:p-12 flex flex-col justify-between overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#FF6B4A]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-[#FF8E53]/15 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#FF6B4A] to-[#FF8E53] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(255,107,74,0.3)]">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-[#141413]">
                Tallyo POS
              </p>
              <p className="text-xs text-[#5C5852]">
                HotBites Kitchen • Karachi
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-12 lg:mt-20 max-w-md"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FF6B4A]/15 text-[#E85334] mb-5">
              QSR Brand &amp; POS Operating System
            </span>
            <h1 className="font-display text-3xl lg:text-5xl font-bold tracking-tight text-[#141413] leading-[1.1]">
              Fast-food POS,{' '}
              <span className="bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] bg-clip-text text-transparent">
                recipe stock
              </span>{' '}
              &amp; kitchen ops in one hub.
            </h1>
            <p className="mt-5 text-sm text-[#5C5852] leading-relaxed">
              Built for high-volume Karachi QSRs: instant PKR checkout, automatic
              recipe-to-inventory deduction, 80mm thermal receipts, and live KDS
              tracking.
            </p>

            <div className="mt-8 flex flex-wrap gap-2.5">
              <div className="px-3.5 py-2 rounded-full bg-white border border-[#F1EDE8] shadow-2xs text-xs font-semibold text-[#141413]">
                <span className="font-mono-num text-[#16A34A]">80mm</span> Thermal
                Print
              </div>
              <div className="px-3.5 py-2 rounded-full bg-white border border-[#F1EDE8] shadow-2xs text-xs font-semibold text-[#141413]">
                Auto Recipe Deduction
              </div>
              <div className="px-3.5 py-2 rounded-full bg-white border border-[#F1EDE8] shadow-2xs text-xs font-semibold text-[#141413]">
                Raast / Cash / COD
              </div>
            </div>
          </motion.div>
        </div>

        <p className="relative z-10 text-xs text-[#5C5852] mt-10">
          Portfolio Prototype • Sitely Digital Studio
        </p>
      </div>

      {/* Right Role Selection Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-lg space-y-5"
        >
          <div>
            <h2 className="font-display text-2xl lg:text-3xl font-bold text-[#141413]">
              Select a Staff Role
            </h2>
            <p className="text-sm text-[#5C5852] mt-1">
              Enter the HotBites Kitchen demo workspace with pre-seeded PKR menu
              and stock data.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF6B4A]/30 bg-[#FFF5F2] p-3.5 text-xs text-[#141413]">
            <Info className="h-4 w-4 text-[#FF6B4A] shrink-0 mt-0.5" />
            <p>
              <strong>Portfolio Prototype:</strong> Select a simulated role below. No
              real credentials or backend authentication are active.
            </p>
          </div>

          <div className="space-y-3">
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const isBusy = loadingRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  disabled={loadingRole !== null}
                  onClick={() => handleSelectRole(item.role)}
                  className="w-full text-left p-4 rounded-[24px] bg-white border border-[#F1EDE8] shadow-[0_6px_24px_rgba(20,20,20,0.035)] hover:border-[#FF6B4A] hover:-translate-y-0.5 transition-all duration-150 flex items-start gap-3.5 cursor-pointer disabled:opacity-60"
                >
                  <div
                    className={`h-11 w-11 rounded-2xl ${item.accent} text-white flex items-center justify-center shrink-0 shadow-xs`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#141413]">
                        {item.title}
                      </span>
                      <Badge variant="neutral">{item.badge}</Badge>
                    </div>
                    <p className="text-xs font-semibold text-[#E85334] mt-0.5">
                      {item.userPreview}
                    </p>
                    <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-stone-400 shrink-0 mt-1" />
                  {isBusy && (
                    <span className="text-xs text-[#E85334] font-semibold">
                      Entering...
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
