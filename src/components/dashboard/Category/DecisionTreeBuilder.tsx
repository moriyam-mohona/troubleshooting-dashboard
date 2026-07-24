"use client";

import { useMemo } from "react";
import { FiChevronDown, FiEdit3, FiTrash2, FiSave, FiPlus, FiLoader } from "react-icons/fi";
import Swal from "sweetalert2";
import { useCreateDecisionTreeMutation, useToggleDecisionTreeDraftStatusMutation } from "@/redux/features/decisionTree/decisionTreeApi";
import { CategoryItem, TreeNode, transformTreeNodesToApiPayload } from "./types";
import QuestionCard from "./QuestionCard";

interface DecisionTreeBuilderProps {
    selectedCategory: CategoryItem | null;
    activeSubcategory: string;
    setActiveSubcategory: (subcategory: string) => void;
    questions: TreeNode[];
    isLoadingTree?: boolean;
    isDraft?: boolean;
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
    onSaveTree?: () => void;
}

export default function DecisionTreeBuilder({
    selectedCategory,
    activeSubcategory,
    setActiveSubcategory,
    questions,
    isLoadingTree = false,
    isDraft = true,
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
    const [createDecisionTree, { isLoading: isSavingTree }] = useCreateDecisionTreeMutation();
    const [toggleDraftStatus, { isLoading: isTogglingStatus }] = useToggleDecisionTreeDraftStatusMutation();

    const currentSubcategory = useMemo(() => {
        if (!selectedCategory?.subcategories) return null;
        return (
            selectedCategory.subcategories.find((sub) => {
                if (typeof sub === "string") {
                    return sub === activeSubcategory;
                }
                return sub.id === activeSubcategory || sub.title === activeSubcategory;
            }) || selectedCategory.subcategories[0] || null
        );
    }, [selectedCategory, activeSubcategory]);

    const activeSubcategoryId = useMemo(() => {
        if (!currentSubcategory) return activeSubcategory;
        if (typeof currentSubcategory === "string") return currentSubcategory;
        return currentSubcategory.id || currentSubcategory.title;
    }, [currentSubcategory, activeSubcategory]);

    const activeSubcategoryTitle = useMemo(() => {
        if (!currentSubcategory) return activeSubcategory;
        if (typeof currentSubcategory === "string") return currentSubcategory;
        return currentSubcategory.title || currentSubcategory.id;
    }, [currentSubcategory, activeSubcategory]);

    const handleToggleDraftStatus = async () => {
        if (!activeSubcategoryId) {
            Swal.fire({
                icon: "warning",
                title: "Select Subcategory",
                text: "Please select a subcategory first.",
                confirmButtonColor: "#15803d",
            });
            return;
        }

        const nextIsDraft = !isDraft;

        try {
            const res = await toggleDraftStatus({
                subCategoryId: activeSubcategoryId,
                isDraft: nextIsDraft,
            }).unwrap();

            Swal.fire({
                icon: "success",
                title: res?.message || "Status Updated Successfully",
                html: `Decision tree status for <b>"${activeSubcategoryTitle}"</b> set to <b>${nextIsDraft ? "Draft" : "Published"}</b>.`,
                toast: true,
                position: "top-end",
                showConfirmButton: false,
                timer: 3000,
            });
        } catch (error: any) {
            console.error("Error toggling decision tree status:", error);
            Swal.fire({
                icon: "error",
                title: "Failed to Update Status",
                text: error?.data?.message || error?.message || "Could not update status.",
                confirmButtonColor: "#ef4444",
            });
        }
    };

    const handleSaveTree = async () => {
        if (!activeSubcategoryId) {
            Swal.fire({
                icon: "warning",
                title: "Select Subcategory",
                text: "Please select a subcategory first before saving the decision tree.",
                confirmButtonColor: "#15803d",
            });
            return;
        }

        if (questions.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "Empty Decision Tree",
                text: "Please add questions to build a decision tree before saving.",
                confirmButtonColor: "#15803d",
            });
            return;
        }

        const payload = {
            treeNodes: transformTreeNodesToApiPayload(questions),
        };

        try {
            const res = await createDecisionTree({
                subCategoryId: activeSubcategoryId,
                data: payload,
            }).unwrap();

            const subcategoryTitle =
                res?.data?.subcategoryTitle ||
                (typeof currentSubcategory === "object" ? currentSubcategory?.title : null) ||
                activeSubcategoryTitle ||
                "Subcategory";

            const categoryTitle =
                res?.data?.categoryTitle ||
                selectedCategory?.name ||
                "Category";

            const successMessage = res?.message || "Decision tree saved successfully";

            Swal.fire({
                icon: "success",
                title: successMessage,
                html: `Decision tree flow for subcategory <b>"${subcategoryTitle}"</b> under category <b>"${categoryTitle}"</b> has been saved successfully.`,
                confirmButtonColor: "#15803d",
            });

        } catch (error: any) {
            console.error("Error creating decision tree:", error);
            Swal.fire({
                icon: "error",
                title: "Failed to Save Decision Tree",
                text:
                    error?.data?.message ||
                    error?.message ||
                    "Something went wrong while creating the decision tree.",
                confirmButtonColor: "#ef4444",
            });
        }
    };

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
                        {selectedCategory.subcategories.map((sub, i) => {
                            const val = typeof sub === "string" ? sub : sub.id || sub.title;
                            const label = typeof sub === "string" ? sub : sub.title || sub.id;
                            return (
                                <option key={val || i} value={val}>
                                    {label}
                                </option>
                            );
                        })}
                    </select>
                    <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 text-lg pointer-events-none" />
                </div>
            </div>

            {/* Decision Tree Builder Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <h2 className="text-lg font-bold text-gray-900">
                                Decision Tree Builder
                            </h2>
                            <button
                                type="button"
                                onClick={handleToggleDraftStatus}
                                disabled={isTogglingStatus || !activeSubcategoryId}
                                className={`px-3 py-1 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs border ${
                                    isDraft
                                        ? "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                                }`}
                                title={`Click to toggle status (Currently ${isDraft ? "Draft" : "Published"})`}
                            >
                                {isTogglingStatus ? (
                                    <FiLoader className="text-xs animate-spin" />
                                ) : (
                                    <span
                                        className={`w-2 h-2 rounded-full ${
                                            isDraft ? "bg-amber-500" : "bg-emerald-500 animate-pulse"
                                        }`}
                                    />
                                )}
                                <span>{isDraft ? "Draft" : "Published"}</span>
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Manage troubleshooting question flow for &quot;{activeSubcategoryTitle}&quot;.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={handleSaveTree}
                            disabled={isSavingTree}
                            className="bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 text-white! active:scale-95 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs shrink-0"
                        >
                            {isSavingTree ? (
                                <FiLoader className="text-base animate-spin" />
                            ) : (
                                <FiSave className="text-base" />
                            )}
                            {isSavingTree ? "Saving..." : "Save Tree"}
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
                {isLoadingTree ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400 space-y-3">
                        <FiLoader className="text-3xl text-[#15803d] animate-spin" />
                        <p className="text-sm font-semibold text-gray-600">
                            Loading decision tree flow for &quot;{activeSubcategoryTitle}&quot;...
                        </p>
                    </div>
                ) : questions.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 text-sm space-y-2">
                        <p className="font-semibold text-gray-500">
                            No decision tree created for &quot;{activeSubcategoryTitle}&quot; yet.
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
                            onClick={handleSaveTree}
                            disabled={isSavingTree}
                            className="bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 text-white! active:scale-95 px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer shadow-sm"
                        >
                            {isSavingTree ? (
                                <FiLoader className="text-lg animate-spin" />
                            ) : (
                                <FiSave className="text-lg" />
                            )}
                            {isSavingTree ? "Saving Tree Data..." : "Save Tree Data"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
