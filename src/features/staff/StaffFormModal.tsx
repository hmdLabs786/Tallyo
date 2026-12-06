import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '../../components/ui';
import { useData } from '../../context';
import type { StaffMember, StaffShift, UserRole } from '../../types';

export interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMember: StaffMember | null;
}

export function StaffFormModal({
  isOpen,
  onClose,
  editingMember,
}: StaffFormModalProps) {
  const { createStaffMember, updateStaffMember } = useData();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('cashier');
  const [shift, setShift] = useState<StaffShift>('Morning');
  const [branch, setBranch] = useState('Gulshan-e-Iqbal Hub');
  const [pinCode, setPinCode] = useState('1234');
  const [status, setStatus] = useState<'On Shift' | 'Off Duty'>('On Shift');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingMember) {
      setName(editingMember.name);
      setEmail(editingMember.email);
      setRole(editingMember.role);
      setShift(editingMember.shift);
      setBranch(editingMember.branch);
      setPinCode(editingMember.pinCode);
      setStatus(editingMember.status);
    } else {
      setName('');
      setEmail('');
      setRole('cashier');
      setShift('Morning');
      setBranch('Gulshan-e-Iqbal Hub');
      setPinCode(String(Math.floor(1000 + Math.random() * 9000)));
      setStatus('On Shift');
    }
  }, [isOpen, editingMember]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        role,
        shift,
        branch: branch.trim() || 'Gulshan-e-Iqbal Hub',
        pinCode: pinCode.slice(0, 4).padStart(4, '0'),
        status,
      };
      if (editingMember) {
        await updateStaffMember(editingMember.id, payload);
      } else {
        await createStaffMember(payload);
      }
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingMember ? `Edit ${editingMember.name}` : 'Add Staff Member'}
      subtitle="Configure role, shift schedule, and 4-digit POS PIN"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="staff-form" isLoading={isSaving}>
            {editingMember ? 'Save Changes' : 'Add Staff'}
          </Button>
        </>
      }
    >
      <form id="staff-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Saad Ahmed"
            required
          />
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="saad@hotbites.pk"
            required
          />
          <Select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            options={[
              { label: 'Admin (Owner)', value: 'admin' },
              { label: 'Manager', value: 'manager' },
              { label: 'Cashier (POS)', value: 'cashier' },
            ]}
          />
          <Select
            label="Shift"
            value={shift}
            onChange={(e) => setShift(e.target.value as StaffShift)}
            options={[
              { label: 'Morning', value: 'Morning' },
              { label: 'Evening', value: 'Evening' },
              { label: 'Night', value: 'Night' },
            ]}
          />
          <Input
            label="Branch Hub"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="4-Digit PIN"
              maxLength={4}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
              required
            />
            <Select
              label="Status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as 'On Shift' | 'Off Duty')
              }
              options={[
                { label: 'On Shift', value: 'On Shift' },
                { label: 'Off Duty', value: 'Off Duty' },
              ]}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
