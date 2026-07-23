"use client";

import React from "react";
import { FiSearch, FiPlus, FiChevronRight } from "react-icons/fi";
import { Spin } from "antd";
import { CategoryItem } from "./types";
import CategoryModal from "./CategoryModal";

interface CategorySidebarProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    categories: CategoryItem[];
    selectedCategory: CategoryItem | null;
    onSelectCategory: (category: CategoryItem) => void;
    showCategoryForm: boolean;
    editingCategoryId: string | null;
    formCategoryName: string;
    setFormCategoryName: (val: string) => void;
    formCategorySubtitle: string;
    setFormCategorySubtitle: (val: string) => void;
    formSubcategories: any[];
    onOpenNewCategory: () => void;
    onCloseCategoryForm: () => void;
    onAddSubcategoryInput: () => void;
    onSubcategoryInputChange: (index: number, val: string) => void;
    onRemoveSubcategoryInput: (index: number) => void;
    onSaveCategory: () => void;
    isLoading?: boolean;
}

export default function CategorySidebar({
    searchQuery,
    setSearchQuery,
    categories,
    selectedCategory,
    onSelectCategory,
    showCategoryForm,
    editingCategoryId,
    formCategoryName,
    setFormCategoryName,
    formCategorySubtitle,
    setFormCategorySubtitle,
    formSubcategories,
    onOpenNewCategory,
    onCloseCategoryForm,
    onAddSubcategoryInput,
    onSubcategoryInputChange,
    onRemoveSubcategoryInput,
    onSaveCategory,
    isLoading = false,
}: CategorySidebarProps) {
    const filteredCategories = categories.filter(
        (cat) =>
            cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cat.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="w-full lg:w-[350px] xl:w-[380px] shrink-0 space-y-4">
            {/* Top Search Bar */}
            <div className="w-full">
                <div className="relative">
                    <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                    <input
                        type="text"
                        placeholder="Search Category..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#15803d]/30 focus:border-[#15803d]"
                    />
                </div>
            </div>

            {/* Category Sidebar Container */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 lg:p-5 shadow-xs space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">Categories</h2>
                    <button
                        onClick={onOpenNewCategory}
                        className="bg-[#15803d] hover:bg-[#166534] text-white! active:scale-95 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    >
                        <FiPlus className="text-base" /> New Category
                    </button>
                </div>

                {/* Fixed Height Scrollable Categories List */}
                <div className="max-h-[420px] overflow-y-auto pr-1 space-y-3 custom-scrollbar">
                    {isLoading ? (
                        <div className="text-center py-10">
                            <Spin size="small" />
                        </div>
                    ) : filteredCategories.length === 0 ? (
                        <div className="text-center py-6 t ext-xs text-gray-400">
                            No categories found.
                        </div>
                    ) : (
                        filteredCategories.map((cat) => {
                            const isSelected = selectedCategory?.id === cat.id;
                            return (
                                <div
                                    key={cat.id}
                                    onClick={() => onSelectCategory(cat)}
                                    className={`p-3.5 rounded-xl transition cursor-pointer flex items-center justify-between border ${
                                        isSelected
                                            ? "border-2 border-[#15803d] bg-[#f0fdf4]"
                                            : "border-gray-100 bg-[#f8fafc] hover:bg-gray-100/80 hover:border-gray-200"
                                    }`}
                                >
                                    <div className="min-w-0 pr-2">
                                        <h3 className="font-bold text-gray-800 text-sm truncate">
                                            {cat.name}
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                                            {cat.subtitle}
                                        </p>
                                    </div>
                                    {isSelected && (
                                        <FiChevronRight className="text-[#15803d] text-lg shrink-0 font-bold" />
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Popup Modal for Add / Edit Category */}
            <CategoryModal
                isOpen={showCategoryForm}
                editingCategoryId={editingCategoryId}
                formCategoryName={formCategoryName}
                setFormCategoryName={setFormCategoryName}
                formCategorySubtitle={formCategorySubtitle}
                setFormCategorySubtitle={setFormCategorySubtitle}
                formSubcategories={formSubcategories}
                onClose={onCloseCategoryForm}
                onAddSubcategoryInput={onAddSubcategoryInput}
                onSubcategoryInputChange={onSubcategoryInputChange}
                onRemoveSubcategoryInput={onRemoveSubcategoryInput}
                onSaveCategory={onSaveCategory}
            />
        </div>
    );
}
