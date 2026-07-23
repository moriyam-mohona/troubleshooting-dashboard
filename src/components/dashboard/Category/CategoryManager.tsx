"use client";

import React, { useState } from "react";
import Swal from "sweetalert2";
import {
    CategoryItem,
    TreeNode,
    Diagnosis,
    INITIAL_CATEGORIES,
    INITIAL_TREE_QUESTIONS,
} from "./types";
import CategorySidebar from "./CategorySidebar";
import DecisionTreeBuilder from "./DecisionTreeBuilder";

// Helper to generate a new empty question node
function createEmptyQuestion(): TreeNode {
    const time = Date.now() + Math.floor(Math.random() * 1000);
    return {
        id: `q-${time}`,
        questionText: "",
        selectedOption: "Yes",
        yesBranch: {
            id: `b-yes-${time}`,
            label: "Yes",
            childQuestions: [],
            hasDiagnosis: false,
            diagnosis: { whatsHappening: "", recommendedFix: "" },
        },
        noBranch: {
            id: `b-no-${time}`,
            label: "No",
            childQuestions: [],
            hasDiagnosis: false,
            diagnosis: { whatsHappening: "", recommendedFix: "" },
        },
    };
}

// Immutable helper: update a specific node in tree
function updateNodeInTree(
    nodes: TreeNode[],
    targetId: string,
    updater: (node: TreeNode) => TreeNode
): TreeNode[] {
    return nodes.map((node) => {
        if (node.id === targetId) {
            return updater(node);
        }
        return {
            ...node,
            yesBranch: {
                ...node.yesBranch,
                childQuestions: updateNodeInTree(node.yesBranch.childQuestions, targetId, updater),
            },
            noBranch: {
                ...node.noBranch,
                childQuestions: updateNodeInTree(node.noBranch.childQuestions, targetId, updater),
            },
        };
    });
}

// Immutable helper: delete a specific node in tree
function deleteNodeInTree(nodes: TreeNode[], targetId: string): TreeNode[] {
    return nodes
        .filter((node) => node.id !== targetId)
        .map((node) => ({
            ...node,
            yesBranch: {
                ...node.yesBranch,
                childQuestions: deleteNodeInTree(node.yesBranch.childQuestions, targetId),
            },
            noBranch: {
                ...node.noBranch,
                childQuestions: deleteNodeInTree(node.noBranch.childQuestions, targetId),
            },
        }));
}

export default function CategoryManager() {
    // Categories state
    const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
    const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(
        INITIAL_CATEGORIES[0]
    );
    const [searchQuery, setSearchQuery] = useState("");

    // Active subcategory state
    const [activeSubcategory, setActiveSubcategory] = useState<string>(
        INITIAL_CATEGORIES[0].subcategories[0] || ""
    );

    // New/Edit Category Form State
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
    const [formCategoryName, setFormCategoryName] = useState("");
    const [formCategorySubtitle, setFormCategorySubtitle] = useState("");
    const [formSubcategories, setFormSubcategories] = useState<string[]>([""]);

    // Decision Tree Questions State per Subcategory (key: categoryId_subcategoryName)
    const [treeQuestions, setTreeQuestions] =
        useState<Record<string, TreeNode[]>>(INITIAL_TREE_QUESTIONS);

    // Current Active Key for Decision Tree
    const treeKey = selectedCategory ? `${selectedCategory.id}_${activeSubcategory}` : "";
    const questions = treeQuestions[treeKey] || [];

    // Handler: Select Category
    const handleSelectCategory = (cat: CategoryItem) => {
        setSelectedCategory(cat);
        if (cat.subcategories.length > 0) {
            setActiveSubcategory(cat.subcategories[0]);
        } else {
            setActiveSubcategory("");
        }
    };

    // Handler: Open Form for New Category
    const handleOpenNewCategory = () => {
        setEditingCategoryId(null);
        setFormCategoryName("");
        setFormCategorySubtitle("");
        setFormSubcategories([""]);
        setShowCategoryForm(true);
    };

    // Handler: Open Form to Edit Category
    const handleEditCategory = (cat: CategoryItem) => {
        setEditingCategoryId(cat.id);
        setFormCategoryName(cat.name);
        setFormCategorySubtitle(cat.subtitle);
        setFormSubcategories(cat.subcategories.length > 0 ? [...cat.subcategories] : [""]);
        setShowCategoryForm(true);
    };

    // Handler: Close Category Form
    const handleCloseCategoryForm = () => {
        setShowCategoryForm(false);
        setEditingCategoryId(null);
        setFormCategoryName("");
        setFormCategorySubtitle("");
        setFormSubcategories([""]);
    };

    // Subcategory inputs management in form
    const handleAddSubcategoryInput = () => {
        setFormSubcategories((prev) => [...prev, ""]);
    };

    const handleSubcategoryInputChange = (index: number, value: string) => {
        setFormSubcategories((prev) => {
            const updated = [...prev];
            updated[index] = value;
            return updated;
        });
    };

    const handleRemoveSubcategoryInput = (index: number) => {
        setFormSubcategories((prev) => prev.filter((_, i) => i !== index));
    };

    // Save Category (New or Edit)
    const handleSaveCategory = () => {
        if (!formCategoryName.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Required Field",
                text: "Please enter a Category Name.",
                confirmButtonColor: "#15803d",
            });
            return;
        }

        const validSubcategories = formSubcategories
            .map((s) => s.trim())
            .filter((s) => s.length > 0);

        if (editingCategoryId) {
            // Edit mode
            setCategories((prev) =>
                prev.map((c) =>
                    c.id === editingCategoryId
                        ? {
                              ...c,
                              name: formCategoryName.trim(),
                              subtitle: formCategorySubtitle.trim(),
                              subcategories:
                                  validSubcategories.length > 0 ? validSubcategories : ["General"],
                          }
                        : c
                )
            );
            if (selectedCategory && selectedCategory.id === editingCategoryId) {
                const updatedCat: CategoryItem = {
                    ...selectedCategory,
                    name: formCategoryName.trim(),
                    subtitle: formCategorySubtitle.trim(),
                    subcategories:
                        validSubcategories.length > 0 ? validSubcategories : ["General"],
                };
                setSelectedCategory(updatedCat);
                if (!updatedCat.subcategories.includes(activeSubcategory)) {
                    setActiveSubcategory(updatedCat.subcategories[0] || "");
                }
            }
            Swal.fire({
                icon: "success",
                title: "Category Updated",
                toast: true,
                position: "top-end",
                showConfirmButton: false,
                timer: 2000,
            });
        } else {
            // New Category mode
            const newCat: CategoryItem = {
                id: `cat-${Date.now()}`,
                name: formCategoryName.trim(),
                subtitle: formCategorySubtitle.trim(),
                subcategories:
                    validSubcategories.length > 0 ? validSubcategories : ["General"],
            };
            setCategories((prev) => [newCat, ...prev]);
            setSelectedCategory(newCat);
            setActiveSubcategory(newCat.subcategories[0] || "");
            Swal.fire({
                icon: "success",
                title: "Category Added",
                toast: true,
                position: "top-end",
                showConfirmButton: false,
                timer: 2000,
            });
        }

        handleCloseCategoryForm();
    };

    // Delete Category
    const handleDeleteCategory = (id: string) => {
        Swal.fire({
            title: "Delete Category?",
            text: "Are you sure you want to delete this category?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, delete it",
        }).then((result) => {
            if (result.isConfirmed) {
                const updated = categories.filter((c) => c.id !== id);
                setCategories(updated);
                if (selectedCategory?.id === id) {
                    const nextSel = updated[0] || null;
                    setSelectedCategory(nextSel);
                    setActiveSubcategory(nextSel?.subcategories[0] || "");
                }
                Swal.fire({
                    icon: "success",
                    title: "Deleted!",
                    toast: true,
                    position: "top-end",
                    showConfirmButton: false,
                    timer: 2000,
                });
            }
        });
    };

    // Decision Tree Operations (Enforcing Single Root Flow per Subcategory)
    const handleAddQuestion = () => {
        if (!treeKey) return;
        // Enforce 1 question flow per subcategory
        if ((treeQuestions[treeKey] || []).length > 0) {
            Swal.fire({
                icon: "info",
                title: "Question Flow Already Exists",
                text: `Subcategory "${activeSubcategory}" already has a question flow. Use "+ Add Question" inside the Yes or No option branches to add follow-up questions.`,
                confirmButtonColor: "#15803d",
            });
            return;
        }

        const newQuestion = createEmptyQuestion();
        setTreeQuestions((prev) => ({
            ...prev,
            [treeKey]: [newQuestion],
        }));
    };

    const handleDeleteQuestion = (questionId: string) => {
        if (!treeKey) return;
        setTreeQuestions((prev) => ({
            ...prev,
            [treeKey]: deleteNodeInTree(prev[treeKey] || [], questionId),
        }));
    };

    const handleQuestionTextChange = (questionId: string, text: string) => {
        if (!treeKey) return;
        setTreeQuestions((prev) => ({
            ...prev,
            [treeKey]: updateNodeInTree(prev[treeKey] || [], questionId, (node) => ({
                ...node,
                questionText: text,
            })),
        }));
    };

    const handleToggleOptionType = (questionId: string, option: "Yes" | "No") => {
        if (!treeKey) return;
        setTreeQuestions((prev) => ({
            ...prev,
            [treeKey]: updateNodeInTree(prev[treeKey] || [], questionId, (node) => ({
                ...node,
                selectedOption: option,
            })),
        }));
    };

    const handleAddSubQuestion = (questionId: string, branch: "Yes" | "No") => {
        if (!treeKey) return;
        setTreeQuestions((prev) => ({
            ...prev,
            [treeKey]: updateNodeInTree(prev[treeKey] || [], questionId, (node) => {
                const subQ = createEmptyQuestion();
                const targetBranch = branch === "Yes" ? node.yesBranch : node.noBranch;
                if (targetBranch.childQuestions.length > 0) return node;

                const updatedBranch = {
                    ...targetBranch,
                    hasDiagnosis: false,
                    diagnosis: { whatsHappening: "", recommendedFix: "" },
                    childQuestions: [subQ],
                };

                return branch === "Yes"
                    ? { ...node, yesBranch: updatedBranch }
                    : { ...node, noBranch: updatedBranch };
            }),
        }));
        Swal.fire({
            icon: "info",
            title: `Sub-Question Added to [${branch}] Branch`,
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 2000,
        });
    };

    const handleToggleDiagnosis = (questionId: string, branch: "Yes" | "No") => {
        if (!treeKey) return;
        setTreeQuestions((prev) => ({
            ...prev,
            [treeKey]: updateNodeInTree(prev[treeKey] || [], questionId, (node) => {
                const targetBranch = branch === "Yes" ? node.yesBranch : node.noBranch;
                const willHaveDiagnosis = !targetBranch.hasDiagnosis;

                const updatedBranch = {
                    ...targetBranch,
                    hasDiagnosis: willHaveDiagnosis,
                    // If turning diagnosis ON, enforce mutual exclusivity by clearing child questions
                    childQuestions: willHaveDiagnosis ? [] : targetBranch.childQuestions,
                    // Reset diagnosis fields if turning OFF
                    diagnosis: willHaveDiagnosis
                        ? targetBranch.diagnosis || { whatsHappening: "", recommendedFix: "" }
                        : { whatsHappening: "", recommendedFix: "" },
                };

                if (branch === "Yes") {
                    return {
                        ...node,
                        yesBranch: updatedBranch,
                    };
                } else {
                    return {
                        ...node,
                        noBranch: updatedBranch,
                    };
                }
            }),
        }));
    };

    const handleDiagnosisChange = (
        questionId: string,
        branch: "Yes" | "No",
        field: "whatsHappening" | "recommendedFix",
        val: string
    ) => {
        if (!treeKey) return;
        setTreeQuestions((prev) => ({
            ...prev,
            [treeKey]: updateNodeInTree(prev[treeKey] || [], questionId, (node) => {
                const targetBranch = branch === "Yes" ? node.yesBranch : node.noBranch;
                const updatedDiag: Diagnosis = {
                    whatsHappening:
                        field === "whatsHappening"
                            ? val
                            : targetBranch.diagnosis?.whatsHappening || "",
                    recommendedFix:
                        field === "recommendedFix"
                            ? val
                            : targetBranch.diagnosis?.recommendedFix || "",
                };
                if (branch === "Yes") {
                    return {
                        ...node,
                        yesBranch: { ...node.yesBranch, diagnosis: updatedDiag },
                    };
                } else {
                    return {
                        ...node,
                        noBranch: { ...node.noBranch, diagnosis: updatedDiag },
                    };
                }
            }),
        }));
    };

    // Save Tree Handler - Logs data to Console & Displays Alert
    const handleSaveTree = () => {
        if (!treeKey || !selectedCategory) return;

        const currentTree = treeQuestions[treeKey] || [];

        console.log("==================================================");
        console.log("🔥 DECISION TREE SAVED SUCCESSFULLY 🔥");
        console.log(`Category: ${selectedCategory.name}`);
        console.log(`Subcategory: ${activeSubcategory}`);
        console.log(`Tree Key: ${treeKey}`);
        console.log("Tree Data JSON String:\n", JSON.stringify(currentTree, null, 2));
        console.log("Tree Raw Object:", currentTree);
        console.log("==================================================");

        Swal.fire({
            icon: "success",
            title: "Decision Tree Saved!",
            html: `Decision tree flow for <b>"${activeSubcategory}"</b> saved successfully.<br/><br/><span style="color:#6b7280; font-size:12px;">Full tree data structure logged to your browser console (F12).</span>`,
            confirmButtonColor: "#15803d",
        });
    };

    return (
        <div className="min-h-screen bg-[#f4f7f6] p-4 lg:p-6 space-y-5 font-sans">
            {/* Main Layout Grid */}
            <div className="flex flex-col lg:flex-row gap-6 items-start">
                {/* Left Sidebar Component */}
                <CategorySidebar
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={handleSelectCategory}
                    showCategoryForm={showCategoryForm}
                    editingCategoryId={editingCategoryId}
                    formCategoryName={formCategoryName}
                    setFormCategoryName={setFormCategoryName}
                    formCategorySubtitle={formCategorySubtitle}
                    setFormCategorySubtitle={setFormCategorySubtitle}
                    formSubcategories={formSubcategories}
                    onOpenNewCategory={handleOpenNewCategory}
                    onCloseCategoryForm={handleCloseCategoryForm}
                    onAddSubcategoryInput={handleAddSubcategoryInput}
                    onSubcategoryInputChange={handleSubcategoryInputChange}
                    onRemoveSubcategoryInput={handleRemoveSubcategoryInput}
                    onSaveCategory={handleSaveCategory}
                />

                {/* Right Decision Tree Builder Component */}
                <DecisionTreeBuilder
                    selectedCategory={selectedCategory}
                    activeSubcategory={activeSubcategory}
                    setActiveSubcategory={setActiveSubcategory}
                    questions={questions}
                    onEditCategory={handleEditCategory}
                    onDeleteCategory={handleDeleteCategory}
                    onAddQuestion={handleAddQuestion}
                    onDeleteQuestion={handleDeleteQuestion}
                    onQuestionTextChange={handleQuestionTextChange}
                    onToggleOptionType={handleToggleOptionType}
                    onAddSubQuestion={handleAddSubQuestion}
                    onToggleDiagnosis={handleToggleDiagnosis}
                    onDiagnosisChange={handleDiagnosisChange}
                    onSaveTree={handleSaveTree}
                />
            </div>
        </div>
    );
}
