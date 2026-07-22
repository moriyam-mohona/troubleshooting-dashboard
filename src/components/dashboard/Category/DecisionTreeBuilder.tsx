"use client";

import React from "react";
import { FiChevronDown, FiEdit3, FiTrash2, FiSave, FiPlus } from "react-icons/fi";
import { CategoryItem, TreeNode } from "./types";
import QuestionCard from "./QuestionCard";

interface DecisionTreeBuilderProps {
    selectedCategory: CategoryItem | null;
    activeSubcategory: string;
    setActiveSubcategory: (subcategory: string) => void;
    questions: TreeNode[];
    onEditCategory: (category: CategoryItem) => void;
    onDeleteCategory: (id: string) => void;
    onAddQuestion: () => void;
    onDeleteQuestion: (questionId: string) => void;
    onQuestionTextChange: (questionId: string, text: string) => void;
    onToggleOptionType: (questionId: string, option: "Yes" | "No") => void;
    onAddSubQuestion: (questionId: string, branch: "Yes" | "No") => void;
    onToggleDiagnosis: (questionId: string, branch: "Yes" | "No") => void;
    onDiagnosisChange: (
        questionId: string,
        branch: "Yes" | "No",
        field: "whatsHappening" | "recommendedFix",
        val: string
    ) => void;
    onSaveTree: () => void;
}

export default function DecisionTreeBuilder({
    selectedCategory,
    activeSubcategory,
    setActiveSubcategory,
    questions,
    onEditCategory,
    onDeleteCategory,
    onAddQuestion,
    onDeleteQuestion,
    onQuestionTextChange,
    onToggleOptionType,
    onAddSubQuestion,
    onToggleDiagnosis,
    onDiagnosisChange,
    onSaveTree,
}: DecisionTreeBuilderProps) {
    if (!selectedCategory) {
        return (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400">
                Select a category from the left menu to view or edit details.
            </div>
        );
    }

    return (
        <div className="flex-1 min-w-0 space-y-4 w-full">
            {/* Top Card: Selected Category Header */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4.5 flex items-center justify-between shadow-xs">
                <div>
                    <h2 className="text-lg font-bold text-gray-900">
                        {selectedCategory.name}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {selectedCategory.subtitle}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onEditCategory(selectedCategory)}
                        className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:text-[#15803d] hover:border-[#15803d] transition cursor-pointer"
                        title="Edit Category"
                    >
                        <FiEdit3 className="text-base" />
                    </button>
                    <button
                        onClick={() => onDeleteCategory(selectedCategory.id)}
                        className="p-2 border border-red-200 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                        title="Delete Category"
                    >
                        <FiTrash2 className="text-base" />
                    </button>
                </div>
            </div>

            {/* Sub Categories Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-2">
                <h3 className="text-sm font-bold text-gray-900">Sub Categories</h3>
                <div className="relative">
                    <select
                        value={activeSubcategory}
                        onChange={(e) => setActiveSubcategory(e.target.value)}
                        className="w-full appearance-none bg-[#f0fdf4]/50 border-2 border-[#15803d] rounded-xl px-4 py-3 text-sm font-semibold text-gray-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#15803d]/30 pr-10"
                    >
                        {selectedCategory.subcategories.map((sub, i) => (
                            <option key={i} value={sub}>
                                {sub}
                            </option>
                        ))}
                    </select>
                    <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 text-lg pointer-events-none" />
                </div>
            </div>

            {/* Decision Tree Builder Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Decision Tree Builder
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Manage troubleshooting question flow for &quot;{activeSubcategory}&quot;.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={onSaveTree}
                            className="bg-[#15803d] hover:bg-[#166534] text-white! active:scale-95 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs shrink-0"
                        >
                            <FiSave className="text-base" /> Save Tree
                        </button>
                        {/* Only show Add Question at top level if no question flow exists yet */}
                        {questions.length === 0 && (
                            <button
                                onClick={onAddQuestion}
                                className="bg-[#f0fdf4] text-[#15803d] border border-[#15803d]/40 hover:bg-[#dcfce7] active:scale-95 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                            >
                                <FiPlus className="text-base" /> Start Question Flow
                            </button>
                        )}
                    </div>
                </div>

                {/* Questions List */}
                {questions.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 text-sm space-y-2">
                        <p className="font-semibold text-gray-500">
                            No decision tree created for &quot;{activeSubcategory}&quot; yet.
                        </p>
                        <p className="text-xs text-gray-400">
                            Click &quot;+ Start Question Flow&quot; above to create Question 1 for this subcategory.
                        </p>
                    </div>
                ) : (
                    questions.map((q, qIndex) => (
                        <QuestionCard
                            key={q.id}
                            node={q}
                            level={1}
                            parentPath={`${qIndex + 1}`}
                            onUpdateQuestionText={onQuestionTextChange}
                            onToggleSelectedOption={onToggleOptionType}
                            onDeleteQuestion={onDeleteQuestion}
                            onAddSubQuestion={onAddSubQuestion}
                            onToggleDiagnosis={onToggleDiagnosis}
                            onUpdateDiagnosis={onDiagnosisChange}
                        />
                    ))
                )}

                {/* Bottom Save Tree Button */}
                {questions.length > 0 && (
                    <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                        <button
                            onClick={onSaveTree}
                            className="bg-[#15803d] hover:bg-[#166534] text-white! active:scale-95 px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer shadow-sm"
                        >
                            <FiSave className="text-lg" /> Save Tree Data
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
