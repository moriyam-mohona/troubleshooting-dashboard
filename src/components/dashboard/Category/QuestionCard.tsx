import React from "react";
import { FiTrash2, FiPlus, FiCornerDownRight, FiCheck } from "react-icons/fi";
import Swal from "sweetalert2";
import { TreeNode } from "./types";

interface QuestionCardProps {
    node: TreeNode;
    level: number;
    parentPath: string;
    onUpdateQuestionText: (id: string, text: string) => void;
    onToggleSelectedOption: (id: string, option: "Yes" | "No") => void;
    onDeleteQuestion: (id: string) => void;
    onAddSubQuestion: (id: string, branch: "Yes" | "No") => void;
    onToggleDiagnosis: (id: string, branch: "Yes" | "No") => void;
    onUpdateDiagnosis: (
        id: string,
        branch: "Yes" | "No",
        field: "whatsHappening" | "recommendedFix",
        val: string
    ) => void;
}

export default function QuestionCard({
    node,
    level,
    parentPath,
    onUpdateQuestionText,
    onToggleSelectedOption,
    onDeleteQuestion,
    onAddSubQuestion,
    onToggleDiagnosis,
    onUpdateDiagnosis,
}: QuestionCardProps) {
    const selectedBranch = node.selectedOption === "Yes" ? node.yesBranch : node.noBranch;
    const isYesSelected = node.selectedOption === "Yes";

    const yesHasContent =
        node.yesBranch.hasDiagnosis || node.yesBranch.childQuestions.length > 0;
    const noHasContent =
        node.noBranch.hasDiagnosis || node.noBranch.childQuestions.length > 0;

    const handleAddQuestionClick = () => {
        if (selectedBranch.hasDiagnosis) {
            const hasText =
                (selectedBranch.diagnosis?.whatsHappening &&
                    selectedBranch.diagnosis.whatsHappening.trim().length > 0) ||
                (selectedBranch.diagnosis?.recommendedFix &&
                    selectedBranch.diagnosis.recommendedFix.trim().length > 0);

            if (hasText) {
                Swal.fire({
                    title: "Replace Answer with Question?",
                    text: "This branch currently has an Answer configured. Adding a follow-up question will remove the Answer. Do you want to proceed?",
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonColor: "#15803d",
                    cancelButtonColor: "#6b7280",
                    confirmButtonText: "Yes, replace with question",
                }).then((result) => {
                    if (result.isConfirmed) {
                        onAddSubQuestion(node.id, node.selectedOption);
                    }
                });
                return;
            }
        }
        onAddSubQuestion(node.id, node.selectedOption);
    };

    const handleToggleDiagnosisClick = () => {
        if (!selectedBranch.hasDiagnosis && selectedBranch.childQuestions.length > 0) {
            Swal.fire({
                title: "Replace Sub-Question(s) with Answer?",
                text: "This branch currently has follow-up question(s). Adding an Answer will remove all sub-questions on this branch. Do you want to proceed?",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#15803d",
                cancelButtonColor: "#6b7280",
                confirmButtonText: "Yes, replace with answer",
            }).then((result) => {
                if (result.isConfirmed) {
                    onToggleDiagnosis(node.id, node.selectedOption);
                }
            });
            return;
        }

        if (selectedBranch.hasDiagnosis) {
            const hasText =
                (selectedBranch.diagnosis?.whatsHappening &&
                    selectedBranch.diagnosis.whatsHappening.trim().length > 0) ||
                (selectedBranch.diagnosis?.recommendedFix &&
                    selectedBranch.diagnosis.recommendedFix.trim().length > 0);

            if (hasText) {
                Swal.fire({
                    title: "Remove Answer?",
                    text: "Are you sure you want to remove the Answer configured for this branch?",
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonColor: "#ef4444",
                    cancelButtonColor: "#6b7280",
                    confirmButtonText: "Yes, remove answer",
                }).then((result) => {
                    if (result.isConfirmed) {
                        onToggleDiagnosis(node.id, node.selectedOption);
                    }
                });
                return;
            }
        }

        onToggleDiagnosis(node.id, node.selectedOption);
    };

    return (
        <div className="space-y-4 w-full pt-2">
            {/* Flat Single Question Card */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4 w-full">
                {/* Header: Level Badge & Remove Button */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <span className="bg-[#f0fdf4] text-[#15803d] border border-[#15803d]/30 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                            <span className="w-2 h-2 rounded-full bg-[#15803d]" />
                            Step {level} • Question {parentPath}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => onDeleteQuestion(node.id)}
                        className="text-xs font-semibold text-red-500 hover:text-red-700 hover:underline transition cursor-pointer flex items-center gap-1"
                    >
                        <FiTrash2 className="text-xs" /> Remove Question
                    </button>
                </div>

                {/* Question Text */}
                <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                        QUESTION TEXT
                    </label>
                    <textarea
                        rows={2}
                        placeholder="Type your question here..."
                        value={node.questionText}
                        onChange={(e) => onUpdateQuestionText(node.id, e.target.value)}
                        className="w-full bg-[#f8fafc] border border-gray-200 rounded-xl p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#15803d] focus:bg-white transition shadow-2xs"
                    />
                </div>

                {/* Branch Option Selector & Action Controls */}
                <div className="bg-[#f8fafc] border border-gray-200/80 rounded-xl p-4 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                                Select Option to Configure Branch:
                            </label>
                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => onToggleSelectedOption(node.id, "Yes")}
                                    className={`px-6 py-2 rounded-xl font-bold text-sm transition cursor-pointer flex items-center gap-2 shadow-2xs ${
                                        isYesSelected
                                            ? "bg-[#15803d] text-white!"
                                            : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                                    }`}
                                >
                                    {isYesSelected && <FiCheck className="text-sm" />} Yes
                                    {yesHasContent && (
                                        <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onToggleSelectedOption(node.id, "No")}
                                    className={`px-6 py-2 rounded-xl font-bold text-sm transition cursor-pointer flex items-center gap-2 shadow-2xs ${
                                        !isYesSelected
                                            ? "bg-red-500 text-white!"
                                            : "bg-white border border-gray-200 text-gray-700 hover:bg-red-50 hover:text-red-600"
                                    }`}
                                >
                                    {!isYesSelected && <FiCheck className="text-sm" />} No
                                    {noHasContent && (
                                        <span className="w-2 h-2 rounded-full bg-rose-300 animate-pulse" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Action buttons under selected option */}
                        <div className="flex items-center gap-2.5 self-end sm:self-auto">
                            {!selectedBranch.hasDiagnosis && selectedBranch.childQuestions.length === 0 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleAddQuestionClick}
                                        className="text-xs font-bold text-[#15803d] bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#15803d]/30 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                                    >
                                        <FiPlus className="text-sm" /> Add Question
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleToggleDiagnosisClick}
                                        className="text-xs font-bold text-[#15803d] bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#15803d]/30 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                                    >
                                        <FiPlus className="text-sm" /> Add Answer
                                    </button>
                                </>
                            )}

                            {selectedBranch.childQuestions.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleToggleDiagnosisClick}
                                    className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                                >
                                    <FiPlus className="text-sm" /> Replace with Answer
                                </button>
                            )}

                            {selectedBranch.hasDiagnosis && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleAddQuestionClick}
                                        className="text-xs font-bold text-[#15803d] bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#15803d]/30 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                                    >
                                        <FiPlus className="text-sm" /> Replace with Question
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleToggleDiagnosisClick}
                                        className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                                    >
                                        <FiTrash2 className="text-xs" /> Remove Answer
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Path Status */}
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 pt-1">
                        <span className={`w-2.5 h-2.5 rounded-full ${isYesSelected ? "bg-emerald-500" : "bg-red-500"}`} />
                        <span>Configuring Branch: <strong>[{node.selectedOption}]</strong></span>
                        {selectedBranch.childQuestions.length > 0 && (
                            <span className="text-[10px] bg-emerald-50 text-[#15803d] border border-emerald-200 px-2 py-0.5 rounded-md font-bold">
                                Leads to Sub-Question
                            </span>
                        )}
                        {selectedBranch.hasDiagnosis && (
                            <span className="text-[10px] bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-md font-bold">
                                Leads to Answer
                            </span>
                        )}
                    </div>
                </div>

                {/* Diagnosis Form Section */}
                {selectedBranch.hasDiagnosis && (
                    <div className="bg-[#f0fdf4]/80 border border-[#15803d]/25 rounded-xl p-4 space-y-3.5 w-full shadow-2xs">
                        <h4 className="text-xs font-bold text-[#15803d] uppercase tracking-wider">
                            Diagnosis / Answer for [{node.selectedOption}] Path
                        </h4>
                        <div>
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                                WHAT&apos;S HAPPENING
                            </label>
                            <textarea
                                rows={2}
                                placeholder="Describe what's happening..."
                                value={selectedBranch.diagnosis?.whatsHappening || ""}
                                onChange={(e) =>
                                    onUpdateDiagnosis(
                                        node.id,
                                        node.selectedOption,
                                        "whatsHappening",
                                        e.target.value
                                    )
                                }
                                className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#15803d]"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                                RECOMMENDED FIX
                            </label>
                            <textarea
                                rows={2}
                                placeholder="Provide recommended steps to fix..."
                                value={selectedBranch.diagnosis?.recommendedFix || ""}
                                onChange={(e) =>
                                    onUpdateDiagnosis(
                                        node.id,
                                        node.selectedOption,
                                        "recommendedFix",
                                        e.target.value
                                    )
                                }
                                className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#15803d]"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Child Sub-Questions Rendered Flat Below Parent Card */}
            {selectedBranch.childQuestions.length > 0 && (
                <div className="space-y-4 pt-1 w-full pl-2 sm:pl-4 border-l-2 border-[#15803d]/30">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#15803d] bg-white border border-emerald-200 px-3.5 py-2.5 rounded-xl shadow-2xs">
                        <FiCornerDownRight className="text-[#15803d] text-base shrink-0 font-bold" />
                        Follow-up Question under [{node.selectedOption}] Branch (Step {level + 1}):
                    </div>
                    {selectedBranch.childQuestions.map((childNode, idx) => (
                        <QuestionCard
                            key={childNode.id}
                            node={childNode}
                            level={level + 1}
                            parentPath={`${parentPath}.${idx + 1}`}
                            onUpdateQuestionText={onUpdateQuestionText}
                            onToggleSelectedOption={onToggleSelectedOption}
                            onDeleteQuestion={onDeleteQuestion}
                            onAddSubQuestion={onAddSubQuestion}
                            onToggleDiagnosis={onToggleDiagnosis}
                            onUpdateDiagnosis={onUpdateDiagnosis}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
