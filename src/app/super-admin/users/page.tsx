'use client';

import React, { useState } from 'react';
import { Users, Search, Shield, CheckCircle2, XCircle, UserCheck } from 'lucide-react';
import { MOCK_USERS } from '@/lib/mock-data';
import { User, UserRole } from '@/types';

export default function SuperAdminUsersPage() {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [searchTerm, setSearchTerm] = useState('');

  const handleToggleStatus = (id: string) => {
    setUsers(
      users.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u))
    );
  };

  const handleRoleChange = (id: string, newRole: UserRole) => {
    setUsers(
      users.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    );
  };

  const filtered = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-white/5">
        <h1 className="text-xl font-extrabold text-white">User Directory & Role-Based Access (RBAC)</h1>
        <p className="text-xs text-neutral-400">
          Search across registered users, manage security privileges, and suspend policy-violating accounts.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#121622] border border-white/10 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <span className="text-xs font-bold text-neutral-400">
          {filtered.length} Users Listed
        </span>
      </div>

      <div className="rounded-3xl bg-[#121622] border border-white/5 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/30 border-b border-white/5 text-[10px] uppercase font-black tracking-wider text-neutral-400">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Contact Phone</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Verification</th>
                <th className="p-4">Account Status</th>
                <th className="p-4 text-right">Access Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-neutral-300">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-black/40 flex-shrink-0">
                        <img src={u.avatarUrl} alt={u.fullName} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="font-bold text-white block">{u.fullName}</span>
                        <span className="text-[10px] text-neutral-400">{u.email}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="font-mono text-neutral-300">{u.phone || 'N/A'}</span>
                  </td>

                  <td className="p-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      className="px-2.5 py-1 rounded-xl bg-black/40 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-purple-500"
                    >
                      <option value="CUSTOMER">Customer</option>
                      <option value="SHOP_OWNER">Shop Owner</option>
                      <option value="DELIVERY_PARTNER">Delivery Partner</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </select>
                  </td>

                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                      ✓ Email Verified
                    </span>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        u.isActive
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggleStatus(u.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        u.isActive
                          ? 'bg-white/5 hover:bg-red-500/20 text-neutral-300 hover:text-red-400'
                          : 'bg-emerald-500 text-white hover:bg-emerald-600'
                      }`}
                    >
                      {u.isActive ? 'Suspend' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
