import { useMemo, useState } from 'react';
import {
  Briefcase,
  Clock,
  Edit2,
  Eye,
  EyeOff,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserCheck,
  UsersRound,
} from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  StatCard,
} from '../../components/ui';
import { useData } from '../../context';
import type { StaffMember, StaffShift, UserRole } from '../../types';
import { cn } from '../../utils';
import { StaffFormModal } from './StaffFormModal';

export function StaffManagementPage() {
  const { staff, updateStaffMember, deleteStaffMember } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | UserRole>('All');
  const [shiftFilter, setShiftFilter] = useState<'All' | StaffShift>('All');
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});

  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<StaffMember | null>(null);
  const [deletingMember, setDeletingMember] = useState<StaffMember | null>(null);

  const kpis = useMemo(() => {
    const onShift = staff.filter((s) => s.status === 'On Shift').length;
    const managers = staff.filter((s) => s.role === 'manager').length;
    const totalOrders = staff.reduce((sum, s) => sum + s.ordersHandled, 0);
    return { total: staff.length, onShift, managers, totalOrders };
  }, [staff]);

  const filteredStaff = useMemo(() => {
    return staff.filter((m) => {
      const matchesRole = roleFilter === 'All' || m.role === roleFilter;
      const matchesShift = shiftFilter === 'All' || m.shift === shiftFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.branch.toLowerCase().includes(q);
      return matchesRole && matchesShift && matchesSearch;
    });
  }, [staff, roleFilter, shiftFilter, searchQuery]);

  const togglePin = (id: string) => {
    setRevealedPins((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Team Members"
          value={String(kpis.total)}
          subtext="Across Karachi hubs"
          accentGradient="from-[#FF6B4A] to-[#FF8E53]"
          icon={<UsersRound className="h-5 w-5" />}
        />
        <StatCard
          label="Currently On Shift"
          value={String(kpis.onShift)}
          subtext="Active on POS & Kitchen"
          trend="up"
          accentGradient="from-[#16A34A] to-emerald-600"
          icon={<UserCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Branch Managers"
          value={String(kpis.managers)}
          subtext="Operations supervisors"
          accentGradient="from-[#141413] to-stone-700"
          icon={<Briefcase className="h-5 w-5" />}
        />
        <StatCard
          label="Orders Processed"
          value={String(kpis.totalOrders)}
          subtext="Cumulative POS orders"
          accentGradient="from-amber-500 to-orange-600"
          icon={<ShoppingBag className="h-5 w-5" />}
        />
      </div>

      {/* Search & Filters */}
      <div className="rounded-[24px] bg-white p-5 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#6B6661] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff by name, email, or branch..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#FAF8F6] border border-[#F1EDE8] text-sm text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/20"
            />
          </div>
          <Button
            onClick={() => {
              setEditingMember(null);
              setFormOpen(true);
            }}
            leftIcon={<Plus className="h-4 w-4" />}
            className="bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] border-none rounded-full"
          >
            Add Staff Member
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {(['All', 'admin', 'manager', 'cashier'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer transition-colors',
                  roleFilter === r
                    ? 'bg-[#141413] text-white'
                    : 'bg-[#FAF8F6] text-[#5C5852] hover:text-[#141413]',
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(['All', 'Morning', 'Evening', 'Night'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShiftFilter(s)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors',
                  shiftFilter === s
                    ? 'bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] text-white'
                    : 'bg-[#FAF8F6] text-[#5C5852] hover:text-[#141413]',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Staff Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredStaff.map((member) => {
          const initials = member.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
          const isRevealed = Boolean(revealedPins[member.id]);
          const onShift = member.status === 'On Shift';

          return (
            <div
              key={member.id}
              className="rounded-[24px] bg-white p-5 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 rounded-full bg-gradient-to-br from-[#FF6B4A] to-[#FF8E53] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                      <span
                        className={cn(
                          'absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white',
                          onShift ? 'bg-[#16A34A]' : 'bg-stone-400',
                        )}
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#141413]">
                        {member.name}
                      </h3>
                      <p className="text-xs text-[#5C5852]">{member.email}</p>
                    </div>
                  </div>
                  <Badge variant={onShift ? 'success' : 'neutral'}>
                    {member.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-[#FAF8F6] text-xs">
                  <div>
                    <p className="text-[10px] text-[#5C5852]">Role &amp; Branch</p>
                    <p className="font-semibold text-[#141413] capitalize truncate">
                      {member.role} • {member.branch}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#5C5852]">Shift</p>
                    <p className="font-semibold text-[#141413] inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#FF6B4A]" /> {member.shift}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[#5C5852]">POS PIN:</span>
                    <span className="font-mono-num font-bold text-[#141413]">
                      {isRevealed ? member.pinCode : '••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePin(member.id)}
                      className="text-[#5C5852] hover:text-[#141413] cursor-pointer"
                      aria-label="Toggle PIN visibility"
                    >
                      {isRevealed ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <span className="font-mono-num text-[#5C5852]">
                    <strong className="text-[#141413]">{member.ordersHandled}</strong>{' '}
                    orders
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#F1EDE8]">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    updateStaffMember(member.id, {
                      status: onShift ? 'Off Duty' : 'On Shift',
                    })
                  }
                >
                  {onShift ? 'Set Off Duty' : 'Start Shift'}
                </Button>

                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingMember(member);
                      setFormOpen(true);
                    }}
                    aria-label="Edit staff"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeletingMember(member)}
                    className="text-rose-600 hover:bg-rose-50"
                    aria-label="Remove staff"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <StaffFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingMember={editingMember}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingMember)}
        onClose={() => setDeletingMember(null)}
        onConfirm={async () => {
          if (deletingMember) {
            await deleteStaffMember(deletingMember.id);
            setDeletingMember(null);
          }
        }}
        title="Remove Staff Member?"
        description={`Are you sure you want to remove ${deletingMember?.name} from the branch roster?`}
        confirmLabel="Remove Staff"
        variant="danger"
      />
    </div>
  );
}
