"use client";

import React from "react";
import { Modal } from "antd";
import { FiPlus, FiTrash2 } from "react-icons/fi";

export interface FormSubcategoryItem {
    id?: string;
    title: string;
}

interface CategoryModalProps {
    isOpen: boolean;
    editingCategoryId: string | null;
    formCategoryName: string;
    setFormCategoryName: (val: string) => void;
    formCategorySubtitle: string;
    setFormCategorySubtitle: (val: string) => void;
    formSubcategories: (string | FormSubcategoryItem)[];
    onClose: () => void;
    onAddSubcategoryInput: () => void;
    onSubcategoryInputChange: (index: number, val: string) => void;
    onRemoveSubcategoryInput: (index: number) => void;
    onSaveCategory: () => void;
}

export default function CategoryModal({
    isOpen,
    editingCategoryId,
    formCategoryName,
    setFormCategoryName,
    formCategorySubtitle,
    setFormCategorySubtitle,
    formSubcategories,
    onClose,
    onAddSubcategoryInput,
    onSubcategoryInputChange,
    onRemoveSubcategoryInput,
    onSaveCategory,
}: CategoryModalProps) {
    return (
        <Modal
            title={
                <span className="font-bold text-gray-900 text-lg">
                    {editingCategoryId ? "Edit Category" : "New Category"}
                </span>
            }
            open={isOpen}
            onCancel={onClose}
            onOk={onSaveCategory}
            okText={editingCategoryId ? "Save Changes" : "Add Category"}
            cancelText="Cancel"
            okButtonProps={{
                style: {
                    backgroundColor: "#15803d",
                    borderColor: "#15803d",
                    borderRadius: "10px",
                    fontWeight: "bold",
                    color: "#ffffff",
                },
            }}
            cancelButtonProps={{
                style: { borderRadius: "10px", fontWeight: "600" },
            }}
            centered
            destroyOnClose
            maskClosable={true}
        >
            <div className="space-y-4 py-3">
                {/* Category Name */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                        Category Name *
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. Tank Monitors"
                        value={formCategoryName}
                        onChange={(e) => setFormCategoryName(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#15803d]"
                    />
                </div>

                {/* Category Subtitle */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                        Category Subtitle *
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. Veeder-Root,Legacy,Console"
                        value={formCategorySubtitle}
                        onChange={(e) => setFormCategorySubtitle(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#15803d]"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                        Shows as subtitle description under category name
                    </p>
                </div>

                {/* Sub Categories */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Sub Category *
                    </label>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                        {formSubcategories.map((sub, idx) => {
                            const val = typeof sub === "string" ? sub : sub?.title || "";
                            return (
                                <div key={idx} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        placeholder="e.g. Probe Out Alarm"
                                        value={val}
                                        onChange={(e) =>
                                            onSubcategoryInputChange(idx, e.target.value)
                                        }
                                        className="flex-1 bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#15803d]"
                                    />
                                    {formSubcategories.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => onRemoveSubcategoryInput(idx)}
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition cursor-pointer"
                                            title="Remove Subcategory"
                                        >
                                            <FiTrash2 className="text-base" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <button
                        type="button"
                        onClick={onAddSubcategoryInput}
                        className="mt-2 text-xs font-bold text-[#15803d] hover:text-[#166534] flex items-center gap-1 cursor-pointer"
                    >
                        <FiPlus className="text-xs" /> Add More Sub Category
                    </button>
                </div>
            </div>
        </Modal>
    );
}
