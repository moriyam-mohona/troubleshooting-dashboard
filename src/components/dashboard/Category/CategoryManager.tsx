"use client";

import React, { useState, useMemo } from "react";
import Swal from "sweetalert2";
import {
  useGetAllCategoriesQuery,
  useGetSingleCategoryDetailsQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from "@/redux/features/categories/categoriesApi";
import { useGetDecisionTreeBySubCategoryQuery } from "@/redux/features/decisionTree/decisionTreeApi";
import { useDebounce } from "@/hooks/useDebounce";
import {
  CategoryItem,
  ApiCategoryItem,
  ApiCategorySubcategory,
  TreeNode,
  Diagnosis,
  extractTreeNodesFromResponse,
  transformApiPayloadToTreeNodes,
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
  updater: (node: TreeNode) => TreeNode,
): TreeNode[] {
  return nodes.map((node) => {
    if (node.id === targetId) {
      return updater(node);
    }
    return {
      ...node,
      yesBranch: {
        ...node.yesBranch,
        childQuestions: updateNodeInTree(
          node.yesBranch.childQuestions,
          targetId,
          updater,
        ),
      },
      noBranch: {
        ...node.noBranch,
        childQuestions: updateNodeInTree(
          node.noBranch.childQuestions,
          targetId,
          updater,
        ),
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
        childQuestions: deleteNodeInTree(
          node.yesBranch.childQuestions,
          targetId,
        ),
      },
      noBranch: {
        ...node.noBranch,
        childQuestions: deleteNodeInTree(
          node.noBranch.childQuestions,
          targetId,
        ),
      },
    }));
}

type FormSubcategoryItem = string | { id?: string; title: string };

function normalizeSubcategory(
  subcategory: string | ApiCategorySubcategory,
): string | import("./types").SubCategoryItem {
  if (typeof subcategory === "string") {
    return subcategory;
  }

  const subId = subcategory.id || subcategory._id;
  const subTitle = subcategory.title || subcategory.name || "";

  if (subId) {
    return { id: subId, title: subTitle || subId };
  }

  return subTitle;
}

export default function CategoryManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch categories using RTK Query
  const { data: categoriesResponse, isLoading: isCategoriesLoading } =
    useGetAllCategoriesQuery({
      searchTerm: debouncedSearch || undefined,
    });

  // Transform API categories directly from the backend response.
  const apiCategories: CategoryItem[] = useMemo(() => {
    const rawCategories = Array.isArray(categoriesResponse?.data)
      ? (categoriesResponse.data as ApiCategoryItem[])
      : [];

    const visibleCategories = rawCategories.filter(
      (cat) => cat.isSystem !== true,
    );

    if (visibleCategories.length === 0) {
      return [];
    }
    return visibleCategories.map((cat) => ({
      id: cat.id || cat._id || "",
      name: cat.title || cat.name || "Untitled Category",
      subtitle: cat.subtitle || "",
      subcategories: Array.isArray(cat.subcategories)
        ? cat.subcategories.map(normalizeSubcategory).filter(Boolean)
        : [],
    }));
  }, [categoriesResponse]);

  const [selectedCategoryState, setSelectedCategory] =
    useState<CategoryItem | null>(null);

  // Active Category derived safely
  const selectedCategory = useMemo(() => {
    if (
      selectedCategoryState &&
      apiCategories.some((c) => c.id === selectedCategoryState.id)
    ) {
      return (
        apiCategories.find((c) => c.id === selectedCategoryState.id) ||
        selectedCategoryState
      );
    }
    return apiCategories[0] || null;
  }, [apiCategories, selectedCategoryState]);

  // New/Edit Category Form State
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );
  const [formCategoryName, setFormCategoryName] = useState("");
  const [formCategorySubtitle, setFormCategorySubtitle] = useState("");
  const [formSubcategories, setFormSubcategories] = useState<
    FormSubcategoryItem[]
  >([{ title: "" }]);

  // Single Category Details fetching for Edit Modal & Subcategory List (Only valid 24-char hex ObjectIDs)
  const categoryIdToFetch = editingCategoryId || selectedCategory?.id || null;
  const isValidObjectId =
    !!categoryIdToFetch && /^[0-9a-fA-F]{24}$/.test(categoryIdToFetch);

  const { data: singleCategoryResponse } = useGetSingleCategoryDetailsQuery(
    categoryIdToFetch,
    {
      skip: !isValidObjectId,
    },
  );

  const singleCategoryData = singleCategoryResponse?.data as
    | ApiCategoryItem
    | undefined;

  // Derived category with details from single category API
  const currentCategoryWithDetails: CategoryItem | null = useMemo(() => {
    if (!selectedCategory) return null;
    if (
      singleCategoryData &&
      (singleCategoryData.id === selectedCategory.id ||
        singleCategoryData._id === selectedCategory.id)
    ) {
      let extractedSubs: (string | import("./types").SubCategoryItem)[] = [];
      if (
        Array.isArray(singleCategoryData.subcategories) &&
        singleCategoryData.subcategories.length > 0
      ) {
        extractedSubs = singleCategoryData.subcategories
          .map((sub) => normalizeSubcategory(sub))
          .filter(Boolean) as (string | import("./types").SubCategoryItem)[];
      } else if (
        typeof singleCategoryData.subtitle === "string" &&
        singleCategoryData.subtitle
      ) {
        extractedSubs = singleCategoryData.subtitle
          .split(",")
          .map((s: string) => s.trim());
      }

      return {
        ...selectedCategory,
        name:
          singleCategoryData.title ||
          singleCategoryData.name ||
          selectedCategory.name,
        subtitle: singleCategoryData.subtitle || selectedCategory.subtitle,
        subcategories:
          extractedSubs.length > 0
            ? extractedSubs
            : selectedCategory.subcategories,
      };
    }
    return selectedCategory;
  }, [selectedCategory, singleCategoryData]);

  // Active subcategory state
  const [manualActiveSubcategory, setManualActiveSubcategory] =
    useState<string>("");

  const activeSubcategory = useMemo(() => {
    const catToUse = currentCategoryWithDetails || selectedCategory;
    const subcategories = catToUse?.subcategories || [];

    const isValidManualSelection =
      !!manualActiveSubcategory &&
      subcategories.some((sub) => {
        if (typeof sub === "string") return sub === manualActiveSubcategory;
        return (
          sub.id === manualActiveSubcategory ||
          sub.title === manualActiveSubcategory
        );
      });

    if (isValidManualSelection) {
      return manualActiveSubcategory;
    }

    const firstSub = subcategories[0];
    if (!firstSub) return "";

    return typeof firstSub === "string"
      ? firstSub
      : firstSub.id || firstSub.title || "";
  }, [currentCategoryWithDetails, selectedCategory, manualActiveSubcategory]);

  // Active Subcategory Object & ID for API calls
  const activeSubcategoryObj = useMemo(() => {
    const catToUse = currentCategoryWithDetails || selectedCategory;
    if (!catToUse?.subcategories) return null;
    return (
      catToUse.subcategories.find((s) => {
        if (typeof s === "string") return s === activeSubcategory;
        return s.id === activeSubcategory || s.title === activeSubcategory;
      }) || null
    );
  }, [currentCategoryWithDetails, selectedCategory, activeSubcategory]);

  const activeSubcategoryId = useMemo(() => {
    if (!activeSubcategoryObj) return activeSubcategory;
    if (typeof activeSubcategoryObj === "string") return activeSubcategoryObj;
    return activeSubcategoryObj.id || activeSubcategoryObj.title;
  }, [activeSubcategoryObj, activeSubcategory]);

  const isSubcategoryObjectId =
    !!activeSubcategoryId && /^[0-9a-fA-F]{24}$/.test(activeSubcategoryId);

  // Query Decision Tree for active subcategory
  const { data: decisionTreeResponse, isLoading: isDecisionTreeLoading } =
    useGetDecisionTreeBySubCategoryQuery(activeSubcategoryId, {
      skip: !isSubcategoryObjectId,
    });

  // Extract isDraft status for current subcategory decision tree
  const isDraft = useMemo(() => {
    if (!decisionTreeResponse?.data) return true;
    const treeData = decisionTreeResponse.data;
    if (typeof treeData.isDraft === "boolean") return treeData.isDraft;
    if (typeof treeData.data?.isDraft === "boolean")
      return treeData.data.isDraft;
    if (typeof treeData.status === "string")
      return treeData.status.toLowerCase() === "draft";
    return true;
  }, [decisionTreeResponse]);

  // Decision Tree Questions State per Subcategory (key: categoryId_subcategoryName)
  const [treeQuestions, setTreeQuestions] = useState<
    Record<string, TreeNode[]>
  >({});

  // Current Active Key for Decision Tree
  const treeKey = currentCategoryWithDetails
    ? `${currentCategoryWithDetails.id}_${activeSubcategory}`
    : selectedCategory
      ? `${selectedCategory.id}_${activeSubcategory}`
      : "";

  const apiTreeQuestions = useMemo(() => {
    if (!decisionTreeResponse || !treeKey) return [];
    const rawApiNodes = extractTreeNodesFromResponse(decisionTreeResponse);
    return transformApiPayloadToTreeNodes(rawApiNodes);
  }, [decisionTreeResponse, treeKey]);

  const questions = treeQuestions[treeKey] || apiTreeQuestions;

  // Handler: Select Category
  const handleSelectCategory = (cat: CategoryItem) => {
    setSelectedCategory(cat);
    if (cat.subcategories.length > 0) {
      const firstSub = cat.subcategories[0];
      const firstVal =
        typeof firstSub === "string" ? firstSub : firstSub.id || firstSub.title;
      setManualActiveSubcategory(firstVal || "");
    } else {
      setManualActiveSubcategory("");
    }
  };

  // Handler: Open Form for New Category
  const handleOpenNewCategory = () => {
    setEditingCategoryId(null);
    setFormCategoryName("");
    setFormCategorySubtitle("");
    setFormSubcategories([{ title: "" }]);
    setShowCategoryForm(true);
  };

  // Handler: Open Form to Edit Category
  const handleEditCategory = (cat: CategoryItem) => {
    setEditingCategoryId(cat.id);
    setFormCategoryName(cat.name);
    setFormCategorySubtitle(cat.subtitle);
    const initialSubs =
      cat.subcategories.length > 0
        ? cat.subcategories.map((s) => {
            if (typeof s === "string") {
              return { title: s };
            }

            return {
              ...(s.id ? { id: s.id } : {}),
              title: s.title,
            };
          })
        : [{ title: "" }];
    setFormSubcategories(initialSubs);
    setShowCategoryForm(true);
  };

  // Handler: Close Category Form
  const handleCloseCategoryForm = () => {
    setShowCategoryForm(false);
    setEditingCategoryId(null);
    setFormCategoryName("");
    setFormCategorySubtitle("");
    setFormSubcategories([{ title: "" }]);
  };

  // Subcategory inputs management in form
  const handleAddSubcategoryInput = () => {
    setFormSubcategories((prev) => [...prev, { title: "" }]);
  };

  const handleSubcategoryInputChange = (index: number, value: string) => {
    setFormSubcategories((prev) => {
      const updated = [...prev];
      const current = updated[index];
      if (typeof current === "object" && current !== null) {
        updated[index] = { ...current, title: value };
      } else {
        updated[index] = { title: value };
      }
      return updated;
    });
  };

  const handleRemoveSubcategoryInput = (index: number) => {
    setFormSubcategories((prev) => prev.filter((_, i) => i !== index));
  };

  // Mutations for Category CRUD
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategoryMutation] = useDeleteCategoryMutation();

  // Save Category (New or Edit)
  const handleSaveCategory = async () => {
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
      .map((s) => {
        if (typeof s === "string") {
          return { title: s.trim() };
        }
        return {
          ...(s.id ? { id: s.id } : {}),
          title: (s.title || "").trim(),
        };
      })
      .filter((s) => s.title.length > 0);

    const categoryPayload = {
      title: formCategoryName.trim(),
      subtitle:
        formCategorySubtitle.trim() ||
        validSubcategories.map((s) => s.title).join(","),
      subcategories: validSubcategories,
    };

    try {
      if (editingCategoryId) {
        // Edit mode
        await updateCategory({
          id: editingCategoryId,
          data: categoryPayload,
        }).unwrap();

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
        await createCategory(categoryPayload).unwrap();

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
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text: message,
      });
    }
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
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCategoryMutation(id).unwrap();
          Swal.fire({
            icon: "success",
            title: "Deleted!",
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 2000,
          });
        } catch (error: unknown) {
          const message =
            error instanceof Error
              ? error.message
              : "Could not delete category.";
          Swal.fire({
            icon: "error",
            title: "Failed to Delete",
            text: message,
          });
        }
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
            ? targetBranch.diagnosis || {
                whatsHappening: "",
                recommendedFix: "",
              }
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
    val: string,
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

  return (
    <div className="min-h-screen bg-[#f4f7f6] p-4 lg:p-6 space-y-5 font-sans">
      {/* Main Layout Grid */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Sidebar Component */}
        <CategorySidebar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categories={apiCategories}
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
          isLoading={isCategoriesLoading}
        />

        {/* Right Decision Tree Builder Component */}
        <DecisionTreeBuilder
          selectedCategory={currentCategoryWithDetails}
          activeSubcategory={activeSubcategory}
          setActiveSubcategory={setManualActiveSubcategory}
          questions={questions}
          isLoadingTree={isDecisionTreeLoading}
          isDraft={isDraft}
          onEditCategory={handleEditCategory}
          onDeleteCategory={handleDeleteCategory}
          onAddQuestion={handleAddQuestion}
          onDeleteQuestion={handleDeleteQuestion}
          onQuestionTextChange={handleQuestionTextChange}
          onToggleOptionType={handleToggleOptionType}
          onAddSubQuestion={handleAddSubQuestion}
          onToggleDiagnosis={handleToggleDiagnosis}
          onDiagnosisChange={handleDiagnosisChange}
        />
      </div>
    </div>
  );
}
