import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Info, ShieldCheck, UserCheck } from 'lucide-react';
import { Badge, Card } from '../../components/ui';
import { useAuth } from '../../context';
import type { UserRole } from '../../types';

const ROLE_OPTIONS: {
  role: UserRole;
  title: string;
  userPreview: string;
  description: string;
  icon: typeof ShieldCheck;
  badge: string;
}[] = [
  {
    role: 'admin',
    title: 'Admin',
    userPreview: 'Ayaan Tariq • Managing Director',
    description:
      'Full workspace access including Settings, Team management, Finance, and all CRUD operations.',
    icon: ShieldCheck,
    badge: 'Full Access',
  },
  {
    role: 'manager',
    title: 'Manager',
    userPreview: 'Hira Siddiqui • Head of Product & Delivery',
    description:
      'Manage Customers, Projects, Tasks, and Finance invoicing. Restricted from Admin Settings.',
    icon: Briefcase,
    badge: 'Operations',
  },
  {
    role: 'member',
    title: 'Member',
    userPreview: 'Bilal Mahmood • Senior Full-Stack Engineer',
    description:
      'Assigned tasks, project progress, and read-only financial visibility.',
    icon: UserCheck,
    badge: 'Contributor',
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
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="lg:w-[44%] bg-[#0F172A] text-white p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <svg
              width="32"
              height="32"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="28" height="28" rx="7" fill="#4F46E5" />
              <path
                d="M8 9.5H20M14 9.5V19.5M9.5 14.5H14"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <p className="text-base font-bold tracking-tight">Tallyo</p>
              <p className="text-xs text-slate-400">by Sitely Digital Studio</p>
            </div>
          </div>

          <div className="mt-12 lg:mt-20 max-w-md">
            <Badge variant="indigo" className="mb-4 bg-indigo-500/20 text-indigo-200 border-indigo-400/30">
              Enterprise Operations Prototype
            </Badge>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight leading-tight">
              Run clients, delivery, and PKR billing in one place.
            </h1>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              A commercial-grade SaaS operations workspace featuring role-based access
              control, project &amp; task tracking, and Raast/IBFT-ready invoicing.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400 mt-10">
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
            <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Select a Demo Role
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Jump straight into the workspace with pre-seeded PKR data.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-900">
            <Info className="h-4 w-4 text-[#4F46E5] shrink-0 mt-0.5" />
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
                <Card
                  key={item.role}
                  noPadding
                  className="hover:border-[#4F46E5] transition-colors"
                >
                  <button
                    type="button"
                    disabled={loadingRole !== null}
                    onClick={() => handleSelectRole(item.role)}
                    className="w-full text-left p-4 flex items-start gap-3.5 cursor-pointer disabled:opacity-60"
                  >
                    <div className="h-10 w-10 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {item.title}
                        </span>
                        <Badge variant="neutral">{item.badge}</Badge>
                      </div>
                      <p className="text-xs font-medium text-[#4F46E5] mt-0.5">
                        {item.userPreview}
                      </p>
                      <p className="text-xs text-[#475569] mt-1">
                        {item.description}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                    {isBusy && (
                      <span className="text-xs text-[#4F46E5] font-medium">
                        Entering...
                      </span>
                    )}
                  </button>
                </Card>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
