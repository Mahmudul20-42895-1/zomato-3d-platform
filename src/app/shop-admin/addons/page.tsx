'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Edit, Layers, Check, X, AlertCircle } from 'lucide-react';
import { useShopCatalogStore } from '@/lib/store';
import { FoodAddonGroup, FoodCustomizationOption } from '@/types';

export default function ShopAdminAddonsPage() {
  const { addonGroups, addAddonGroup, updateAddonGroup, deleteAddonGroup } = useShopCatalogStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);

  // Form Fields
  const [groupName, setGroupName] = useState('');
  const [isRequired, setIsRequired] = useState(false);
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [options, setOptions] = useState<Array<{ name: string; price: string }>>([
    { name: 'Standard / Regular', price: '0.00' },
    { name: 'Large / Premium', price: '3.50' },
  ]);
  const [formError, setFormError] = useState('');

  const openAddModal = () => {
    setEditingGroupId(null);
    setGroupName('');
    setIsRequired(false);
    setAllowMultiple(false);
    setOptions([
      { name: 'Standard / Regular', price: '0.00' },
      { name: 'Large / Premium', price: '3.50' },
    ]);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (group: FoodAddonGroup) => {
    setEditingGroupId(group.id);
    setGroupName(group.name);
    setIsRequired(group.isRequired);
    setAllowMultiple(group.allowMultiple);
    setOptions(
      group.options.map((opt) => ({
        name: opt.name,
        price: opt.additionalPrice.toFixed(2),
      }))
    );
    setFormError('');
    setIsModalOpen(true);
  };

  const handleAddOptionRow = () => {
    setOptions([...options, { name: '', price: '0.00' }]);
  };

  const handleRemoveOptionRow = (index: number) => {
    if (options.length <= 1) return;
    setOptions(options.filter((_, idx) => idx !== index));
  };

  const handleOptionChange = (index: number, field: 'name' | 'price', value: string) => {
    const updated = [...options];
    updated[index][field] = value;
    setOptions(updated);
  };

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!groupName.trim()) {
      setFormError('Requirement / Group name is required.');
      return;
    }

    const validOptions = options.filter((o) => o.name.trim() !== '');
    if (validOptions.length === 0) {
      setFormError('Please add at least one valid option.');
      return;
    }

    const parsedOptions: FoodCustomizationOption[] = validOptions.map((opt, idx) => ({
      id: 'opt_' + Date.now() + '_' + idx,
      addonGroupId: editingGroupId || 'group_' + Date.now(),
      name: opt.name.trim(),
      additionalPrice: parseFloat(opt.price) || 0.0,
      isDefault: idx === 0 && !allowMultiple,
    }));

    if (editingGroupId) {
      updateAddonGroup(editingGroupId, {
        name: groupName.trim(),
        isRequired,
        allowMultiple,
        maxSelection: allowMultiple ? 5 : 1,
        options: parsedOptions,
      });
    } else {
      addAddonGroup({
        name: groupName.trim(),
        isRequired,
        allowMultiple,
        maxSelection: allowMultiple ? 5 : 1,
        options: parsedOptions,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-5xl pb-20">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl font-extrabold text-white">Food Customizations & Requirements</h1>
          <p className="text-xs text-neutral-400">
            Define requirements (Bun type, Crust size, Spice level, Extra toppings) with single or multi-select and extra charges.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          + Create Requirement Group
        </button>
      </div>

      {/* Requirement Groups List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addonGroups.map((group) => (
          <div
            key={group.id}
            className="p-5 rounded-3xl bg-[#141823] border border-white/5 space-y-4 shadow-xl hover:border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-white">{group.name}</h3>
                    {group.isRequired ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[9px] font-bold uppercase tracking-wider">
                        Required
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 border border-white/10 text-[9px] font-bold uppercase tracking-wider">
                        Optional
                      </span>
                    )}

                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-bold uppercase tracking-wider">
                      {group.allowMultiple ? 'Multi-Select (Checkbox)' : 'Single-Select (Radio)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    {group.options.length} options configured
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(group)}
                    className="p-1.5 rounded-xl bg-black/40 text-neutral-300 border border-white/10 hover:text-white hover:bg-neutral-800 transition-all"
                    title="Edit Group"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Delete requirement group "${group.name}"?`)) {
                        deleteAddonGroup(group.id);
                      }
                    }}
                    className="p-1.5 rounded-xl bg-black/40 text-rose-400 border border-white/10 hover:bg-rose-950/40 transition-all"
                    title="Delete Group"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Options Table Preview */}
              <div className="space-y-1.5 pt-3">
                {group.options.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-black/40 border border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-neutral-200">{opt.name}</span>
                    </div>

                    <span className="font-mono text-emerald-400 font-semibold text-[11px]">
                      {opt.additionalPrice === 0 ? 'Free (+$0.00)' : `+$${opt.additionalPrice.toFixed(2)}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ============================================================== */}
      {/* REQUIREMENT GROUP MODAL                                        */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#141823] border border-white/10 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                {editingGroupId ? 'Edit Requirement Group' : 'Create Requirement Group'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveGroup} className="space-y-4 text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Requirement / Addon Name *</label>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. Choose Bun Type, Extra Cheese, Spicy Level"
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Requirement Type Toggles */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-black/30 border border-white/10">
                {/* Required vs Optional */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white font-bold text-xs">Required Step</div>
                    <div className="text-[10px] text-neutral-400">Must pick before add</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isRequired}
                    onChange={(e) => setIsRequired(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>

                {/* Single vs Multi Select */}
                <div className="flex items-center justify-between border-l border-white/10 pl-3">
                  <div>
                    <div className="text-white font-bold text-xs">Multi-Select</div>
                    <div className="text-[10px] text-neutral-400">Allows multiple picks</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowMultiple}
                    onChange={(e) => setAllowMultiple(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Options List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-neutral-300 font-bold block">
                    Options & Price Additions
                  </label>
                  <button
                    type="button"
                    onClick={handleAddOptionRow}
                    className="text-emerald-400 hover:text-emerald-300 font-bold text-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Option
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt.name}
                        onChange={(e) => handleOptionChange(idx, 'name', e.target.value)}
                        placeholder={`Option ${idx + 1} name`}
                        className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500 text-xs"
                      />
                      <div className="w-24 relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs">
                          +$
                        </span>
                        <input
                          type="number"
                          step="0.25"
                          value={opt.price}
                          onChange={(e) => handleOptionChange(idx, 'price', e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-7 pr-2 py-2 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500 text-xs font-mono"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveOptionRow(idx)}
                        disabled={options.length <= 1}
                        className="p-2 rounded-xl bg-black/40 text-neutral-500 hover:text-rose-400 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shadow-lg shadow-emerald-600/20"
                >
                  {editingGroupId ? 'Update Requirement' : 'Save Requirement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
