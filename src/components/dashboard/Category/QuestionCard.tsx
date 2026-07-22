"use client";

import React from "react";
import { FiTrash2, FiPlus, FiCornerDownRight, FiCheck } from "react-icons/fi";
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

    return (
        <div className="space-y-4 pt-2">
            {/* Question Header & Level Badge */}
            <div className="flex items-center justify-between">
                <span className="bg-[#f0fdf4] text-[#15803d] border border-[#15803d]/30 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-[#15803d]" />
                    Question {parentPath}
                </span>
                <button
                    type="button"
                    onClick={() => onDeleteQuestion(node.id)}
                    className="text-xs font-semibold text-red-500 hover:text-red-700 hover:underline transition cursor-pointer flex items-center gap-1"
                >
                    <FiTrash2 className="text-xs" /> Remove Question
                </button>
            </div>

            {/* Question Card Block */}
            <div className="border-2 border-dashed border-[#15803d]/50 bg-[#f0fdf4]/40 rounded-2xl p-4 lg:p-5 space-y-4 shadow-xs">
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
                        className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#15803d] focus:border-transparent transition shadow-2xs"
                    />
                </div>

                {/* Option Selector (Yes / No Buttons) */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-2">
                        Select Option to Configure Branch:
                    </label>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => onToggleSelectedOption(node.id, "Yes")}
                            className={`px-7 py-2 rounded-xl font-bold text-sm transition cursor-pointer flex items-center gap-2 shadow-xs ${
                                isYesSelected
                                    ? "bg-[#15803d] text-white!"
                                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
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
                            className={`px-7 py-2 rounded-xl font-bold text-sm transition cursor-pointer flex items-center gap-2 shadow-xs ${
                                !isYesSelected
                                    ? "bg-red-500 text-white!"
                                    : "bg-white border border-gray-300 text-gray-700 hover:bg-red-50 hover:text-red-600"
                            }`}
                        >
                            {!isYesSelected && <FiCheck className="text-sm" />} No
                            {noHasContent && (
                                <span className="w-2 h-2 rounded-full bg-rose-300 animate-pulse" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Branch Configuration Box */}
                <div className="border border-emerald-200 bg-white rounded-xl p-4 space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                        <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                            <span
                                className={`w-2.5 h-2.5 rounded-full ${
                                    isYesSelected ? "bg-emerald-500" : "bg-red-500"
                                }`}
                            />
                            Configuring Option Branch:{" "}
                            <strong
                                className={isYesSelected ? "text-[#15803d]" : "text-red-600"}
                            >
                                [{node.selectedOption}]
                            </strong>
                        </span>

                        {/* Action buttons under selected option */}
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => onAddSubQuestion(node.id, node.selectedOption)}
                                className="text-xs font-bold text-[#15803d] hover:text-[#166534] bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#15803d]/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                            >
                                <FiPlus className="text-sm" /> Add Question
                            </button>
                            <button
                                type="button"
                                onClick={() => onToggleDiagnosis(node.id, node.selectedOption)}
                                className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer border ${
                                    selectedBranch.hasDiagnosis
                                        ? "text-red-600 bg-red-50 border-red-200 hover:bg-red-100"
                                        : "text-[#15803d] bg-[#f0fdf4] border-[#15803d]/30 hover:bg-[#dcfce7]"
                                }`}
                            >
                                <FiPlus className="text-sm" />{" "}
                                {selectedBranch.hasDiagnosis ? "Remove Answer" : "Add Answer"}
                            </button>
                        </div>
                    </div>

                    {/* Add Diagnosis / Answer Box */}
                    {selectedBranch.hasDiagnosis && (
                        <div className="border-2 border-dashed border-[#15803d]/40 bg-[#f0fdf4]/80 rounded-xl p-4 space-y-3.5">
                            <div className="flex items-center justify-between">
                                <h4 className="text-xs font-bold text-[#15803d] uppercase tracking-wider">
                                    Diagnosis / Answer for [{node.selectedOption}] Path
                                </h4>
                            </div>

                            {/* WHAT'S HAPPENING */}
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

                            {/* RECOMMENDED FIX */}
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

                    {/* Sub-Questions under selected option */}
                    {selectedBranch.childQuestions.length > 0 && (
                        <div className="space-y-4 pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                                <FiCornerDownRight className="text-[#15803d] text-base" />
                                Sub-Questions under [{node.selectedOption}] Branch:
                            </div>
                            <div className="pl-1 sm:pl-3 border-l-2 border-[#15803d]/40 space-y-4">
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
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
