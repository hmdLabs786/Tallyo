import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  Info,
  ShieldCheck,
  Sparkles,
  UserCheck,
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
  gradient: string;
}[] = [
  {
    role: 'admin',
    title: 'Admin',
    userPreview: 'Ayaan Tariq • Managing Director',
    description:
      'Full workspace access including Settings, Team management, Finance, and all CRUD operations.',
    icon: ShieldCheck,
    badge: 'Full Access',
    gradient: 'from-indigo-500 to-violet-600',
  },
  {
    role: 'manager',
    title: 'Manager',
    userPreview: 'Hira Siddiqui • Head of Product & Delivery',
    description:
      'Manage Customers, Projects, Tasks, and Finance invoicing. Restricted from Admin Settings.',
    icon: Briefcase,
    badge: 'Operations',
    gradient: 'from-cyan-500 to-indigo-600',
  },
  {
    role: 'member',
    title: 'Member',
    userPreview: 'Bilal Mahmood • Senior Full-Stack Engineer',
    description:
      'Assigned tasks, project progress, and read-only financial visibility.',
    icon: UserCheck,
    badge: 'Contributor',
    gradient: 'from-emerald-500 to-cyan-600',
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
      navigate('/dashboard');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Editorial Obsidian-Indigo Aurora Panel */}
      <div className="relative lg:w-[46%] bg-[#090D16] text-white p-8 lg:p-12 flex flex-col justify-between overflow-hidden">
        {/* Animated Aurora Orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -25, 0], y: [0, 25, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-1/3 -right-20 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, 20, 0], y: [0, 15, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-fuchsia-600/20 blur-3xl"
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-xl bg-indigo-500 blur-md opacity-60" />
              <svg
                width="34"
                height="34"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative"
              >
                <rect width="28" height="28" rx="7" fill="url(#tallyoLoginGrad)" />
                <path
                  d="M8 9.5H20M14 9.5V19.5M9.5 14.5H14"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="tallyoLoginGrad" x1="0" y1="0" x2="28" y2="28">
                    <stop stopColor="#4F46E5" />
                    <stop offset="1" stopColor="#C026D3" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-tight">Tallyo</p>
              <p className="text-xs text-slate-400">by Sitely Digital Studio</p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-12 lg:mt-20 max-w-md"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-indigo-200 backdrop-blur-md mb-5">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Enterprise Operations Prototype
            </span>
            <h1 className="font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.1]">
              Run clients, delivery &amp;{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">
                PKR billing
              </span>{' '}
              in one place.
            </h1>
            <p className="mt-5 text-sm text-slate-300 leading-relaxed">
              A commercial-grade SaaS operations workspace featuring role-based access
              control, project &amp; task tracking, and Raast/IBFT-ready invoicing.
            </p>

            {/* Floating Glassmorphic Preview Pills */}
            <div className="mt-8 flex flex-wrap gap-2.5">
              <div className="px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-slate-200">
                <span className="font-mono-num font-semibold text-emerald-300">
                  PKR 671,250
                </span>{' '}
                Collected
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-slate-200">
                Raast / IBFT Ready
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-slate-200">
                Live RBAC Switcher
              </div>
            </div>
          </motion.div>
        </div>

        <p className="relative z-10 text-xs text-slate-400 mt-10">
          Portfolio Prototype • Sitely Digital Studio
        </p>
      </div>

      {/* Right Glassmorphic Role Selection Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-lg space-y-5"
        >
          <div>
            <h2 className="font-display text-2xl lg:text-3xl font-bold text-[#0F172A]">
              Select a Demo Role
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Jump straight into the workspace with pre-seeded PKR data.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-200/70 bg-indigo-50/70 backdrop-blur-md p-3.5 text-xs text-indigo-950">
            <Info className="h-4 w-4 text-[#4F46E5] shrink-0 mt-0.5" />
            <p>
              <strong>Portfolio Prototype:</strong> Select a simulated role below. No
              real credentials or backend authentication are active.
            </p>
          </div>

          <div className="space-y-3">
            {ROLE_OPTIONS.map((item, idx) => {
              const Icon = item.icon;
              const isBusy = loadingRole === item.role;
              return (
                <motion.button
                  key={item.role}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.06 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  disabled={loadingRole !== null}
                  onClick={() => handleSelectRole(item.role)}
                  className="w-full text-left p-4 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/70 shadow-[0_8px_30px_rgb(15,23,42,0.05)] hover:border-indigo-400/70 hover:shadow-[0_18px_35px_-15px_rgba(79,70,229,0.25)] transition-all duration-200 flex items-start gap-3.5 cursor-pointer disabled:opacity-60"
                >
                  <div
                    className={`h-11 w-11 rounded-xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center shrink-0 shadow-md`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#0F172A]">
                        {item.title}
                      </span>
                      <Badge variant="indigo">{item.badge}</Badge>
                    </div>
                    <p className="text-xs font-semibold text-[#4F46E5] mt-0.5">
                      {item.userPreview}
                    </p>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                  {isBusy && (
                    <span className="text-xs text-[#4F46E5] font-semibold">
                      Entering...
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
