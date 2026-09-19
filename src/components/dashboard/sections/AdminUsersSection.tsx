import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Users, 
  RefreshCw, 
  X, 
  Search, 
  UserCheck, 
  UserX, 
  Clock, 
  Trash2 
} from 'lucide-react';
import { AppUser, UserRole } from '../types/dashboard.types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

interface AdminUsersSectionProps {
  users: AppUser[];
  filteredUsers: AppUser[];
  userSearchQuery: string;
  setUserSearchQuery: (query: string) => void;
  userFilter: string;
  setUserFilter: (filter: 'all' | 'pending' | 'approved' | 'rejected') => void;
  userRoleFilter: string;
  setUserRoleFilter: (role: string) => void;
  refreshing: boolean;
  onRefresh: () => void;
  onClose?: () => void;
  onApproveUser: (userId: string) => void;
  onRejectUser: (userId: string, reason?: string) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateUserRole: (userId: string, role: UserRole) => void;
}

import { FieldLabel, FieldError, focusFirstInvalidField } from '@/components/common/FormValidation';
import { validateRequired } from '@/lib/validation';

export const AdminUsersSection: React.FC<AdminUsersSectionProps> = ({
  filteredUsers,
  userSearchQuery,
  setUserSearchQuery,
  userFilter,
  setUserFilter,
  userRoleFilter,
  setUserRoleFilter,
  refreshing,
  onRefresh,
  onClose,
  onApproveUser,
  onRejectUser,
  onDeleteUser,
  onUpdateUserRole,
}) => {
  const [rejectingUserId, setRejectingUserId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Incomplete or unverified documentation');
  const [rejectError, setRejectError] = useState<string | null>(null);

  const handleConfirmReject = () => {
    const err = validateRequired(rejectionReason, 'Rejection reason');
    if (err) {
      setRejectError(err);
      focusFirstInvalidField(['reject-reason']);
      return;
    }
    if (rejectionReason.trim().length < 3) {
      setRejectError('Rejection reason must be at least 3 characters.');
      focusFirstInvalidField(['reject-reason']);
      return;
    }
    setRejectError(null);
    if (rejectingUserId) {
      onRejectUser(rejectingUserId, rejectionReason.trim());
      setRejectingUserId(null);
      setRejectionReason('Incomplete or unverified documentation');
    }
  };

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg p-5 border border-border/70 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-primary flex items-center gap-2">
          <Users className="h-5 w-5" />
          User Account Management
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={refreshing}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name or email..."
            value={userSearchQuery}
            onChange={(e) => setUserSearchQuery(e.target.value)}
            className="pl-9 text-xs sm:text-sm"
          />
        </div>
        <select
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value as any)}
          className="px-3 py-2 border border-input rounded-md text-xs sm:text-sm bg-background"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={userRoleFilter}
          onChange={(e) => setUserRoleFilter(e.target.value)}
          className="px-3 py-2 border border-input rounded-md text-xs sm:text-sm bg-background"
        >
          <option value="all">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="teacher">Teacher</option>
          <option value="student">Student</option>
          <option value="alumni">Alumni</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-lg border border-border/60">
        <table className="w-full text-left text-xs sm:text-sm min-w-[620px]">
          <thead className="bg-muted/60 text-muted-foreground font-semibold uppercase tracking-wider text-[11px] border-b border-border/60">
            <tr>
              <th className="p-3">User</th>
              <th className="p-3">Assigned Role</th>
              <th className="p-3">Account Status</th>
              <th className="p-3">Joined Date</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground text-xs">
                  No users found matching current filters.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                  <td className="p-3">
                    <p className="font-semibold text-foreground text-xs sm:text-sm">{u.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate max-w-[180px]">{u.email}</p>
                  </td>
                  <td className="p-3">
                    <select
                      value={u.role}
                      onChange={(e) => onUpdateUserRole(u.id, e.target.value as UserRole)}
                      className="text-xs border border-input rounded px-2 py-1 bg-background text-foreground"
                      disabled={u.status !== 'approved'}
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="admin">Admin</option>
                      <option value="teacher">Teacher</option>
                      <option value="student">Student</option>
                      <option value="alumni">Alumni</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.status === 'approved'
                          ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                          : u.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300'
                          : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {u.status === 'approved' && <UserCheck className="h-3 w-3 mr-1" />}
                      {u.status === 'pending' && <Clock className="h-3 w-3 mr-1" />}
                      {u.status === 'rejected' && <UserX className="h-3 w-3 mr-1" />}
                      <span className="capitalize">{u.status}</span>
                    </span>
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {u.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => onApproveUser(u.id)}
                            className="text-xs px-2.5 h-7 bg-primary text-primary-foreground font-medium"
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setRejectingUserId(u.id)}
                            className="text-xs px-2.5 h-7"
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteUser(u.id)}
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                        title="Delete User"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Reject Reason Dialog */}
      <Dialog open={Boolean(rejectingUserId)} onOpenChange={(open) => { if (!open) setRejectingUserId(null); }}>
        <DialogContent className="sm:max-w-[420px] p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Reject User Registration</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Provide a reason for declining this registration. The applicant will see this note.
            </DialogDescription>
          </DialogHeader>
          <div className="py-3 space-y-1.5">
            <FieldLabel htmlFor="reject-reason" required>
              Rejection Reason
            </FieldLabel>
            <Input
              id="reject-reason"
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                if (rejectError) setRejectError(null);
              }}
              placeholder="e.g. Unverified credentials"
              aria-required="true"
              aria-invalid={Boolean(rejectError)}
              aria-describedby={rejectError ? "reject-reason-error" : undefined}
              className={`text-sm ${rejectError ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            />
            <FieldError id="reject-reason-error" error={rejectError} />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setRejectingUserId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleConfirmReject}>
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
