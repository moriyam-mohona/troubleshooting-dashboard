export interface Diagnosis {
    whatsHappening: string;
    recommendedFix: string;
}

export interface TreeBranch {
    id: string;
    label: "Yes" | "No";
    childQuestions: TreeNode[];
    hasDiagnosis?: boolean;
    diagnosis?: Diagnosis;
}

export interface TreeNode {
    id: string;
    questionText: string;
    selectedOption: "Yes" | "No";
    yesBranch: TreeBranch;
    noBranch: TreeBranch;
}

export interface SubCategoryItem {
    id: string;
    title: string;
}

export interface CategoryItem {
    id: string;
    name: string;
    subtitle: string;
    subcategories: (string | SubCategoryItem)[];
}

export interface ApiBranchPayload {
    hasDiagnosis: boolean;
    diagnosis: { whatsHappening: string; recommendedFix: string } | null;
    childQuestions: ApiNodePayload[];
}

export interface ApiNodePayload {
    questionText: string;
    yesBranch: ApiBranchPayload;
    noBranch: ApiBranchPayload;
}

export function transformBranchToApiPayload(branch: TreeBranch): ApiBranchPayload {
    const hasDiagnosis = Boolean(branch.hasDiagnosis);
    const diagnosis =
        hasDiagnosis && branch.diagnosis
            ? {
                  whatsHappening: branch.diagnosis.whatsHappening || "",
                  recommendedFix: branch.diagnosis.recommendedFix || "",
              }
            : null;

    const childQuestions: ApiNodePayload[] =
        Array.isArray(branch.childQuestions) && branch.childQuestions.length > 0
            ? transformTreeNodesToApiPayload(branch.childQuestions)
            : [];

    return {
        hasDiagnosis,
        diagnosis,
        childQuestions,
    };
}

export function transformTreeNodesToApiPayload(nodes: TreeNode[]): ApiNodePayload[] {
    if (!Array.isArray(nodes)) return [];
    return nodes.map((node) => ({
        questionText: node.questionText || "",
        yesBranch: transformBranchToApiPayload(node.yesBranch),
        noBranch: transformBranchToApiPayload(node.noBranch),
    }));
}

export function transformApiBranchToTreeBranch(
    apiBranch: any,
    label: "Yes" | "No",
    parentId: string
): TreeBranch {
    const time = Math.floor(Math.random() * 100000);
    const branchId =
        apiBranch?._id || apiBranch?.id || `b-${label.toLowerCase()}-${parentId}-${time}`;
    const hasDiagnosis = Boolean(apiBranch?.hasDiagnosis);

    const childQuestions = Array.isArray(apiBranch?.childQuestions)
        ? transformApiPayloadToTreeNodes(apiBranch.childQuestions)
        : [];

    const diagnosis: Diagnosis =
        hasDiagnosis && apiBranch?.diagnosis
            ? {
                  whatsHappening: apiBranch.diagnosis.whatsHappening || "",
                  recommendedFix: apiBranch.diagnosis.recommendedFix || "",
              }
            : { whatsHappening: "", recommendedFix: "" };

    return {
        id: branchId,
        label,
        childQuestions,
        hasDiagnosis,
        diagnosis,
    };
}

export function transformApiPayloadToTreeNodes(apiNodes: any[]): TreeNode[] {
    if (!Array.isArray(apiNodes)) return [];
    return apiNodes.map((node, index) => {
        const nodeId = node._id || node.id || `q-${Date.now()}-${index}`;
        return {
            id: nodeId,
            questionText: node.questionText || "",
            selectedOption: "Yes",
            yesBranch: transformApiBranchToTreeBranch(node.yesBranch, "Yes", nodeId),
            noBranch: transformApiBranchToTreeBranch(node.noBranch, "No", nodeId),
        };
    });
}

export function extractTreeNodesFromResponse(res: any): any[] {
    if (!res) return [];
    const data = res.data;
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.treeNodes)) return data.treeNodes;
    if (Array.isArray(data.data?.treeNodes)) return data.data.treeNodes;
    if (Array.isArray(data.nodes)) return data.nodes;
    return [];
}



export const INITIAL_CATEGORIES: CategoryItem[] = [
    {
        id: "cat-1",
        name: "Tank Monitors",
        subtitle: "Veeder-Root,Legacy,Console",
        subcategories: ["Probe Out Alarm", "Console Sensor Error", "High Level Warning"],
    },
    {
        id: "cat-2",
        name: "Dispenser & Pumps",
        subtitle: "Gilbarco, Wayne, Bennett",
        subcategories: ["No Flow / Slow Flow", "Display Fault", "Nozzle Sensor Error"],
    },
    {
        id: "cat-3",
        name: "POS & Card Readers",
        subtitle: "Verifone, NCR, Passport",
        subcategories: ["Pinpad Offline", "Receipt Printer Error", "Network Timeout"],
    },
    {
        id: "cat-4",
        name: "Leak Detection",
        subtitle: "TLS-350, TLS-450PLUS",
        subcategories: ["Line Leak Test Failed", "Sump Sensor Warning"],
    },
    {
        id: "cat-5",
        name: "Submersible Turbines",
        subtitle: "Red Jacket, FE Petro",
        subcategories: ["PMP Motor Overload", "Relay Tripped"],
    },
];

export const INITIAL_TREE_QUESTIONS: Record<string, TreeNode[]> = {
    "cat-1_Probe Out Alarm": [
        {
            id: "q-101",
            questionText: "Is the console displaying probe power fault or open loop alarm?",
            selectedOption: "Yes",
            yesBranch: {
                id: "b-yes-101",
                label: "Yes",
                childQuestions: [
                    {
                        id: "q-102",
                        questionText: "Did checking wire connections fix the probe status?",
                        selectedOption: "No",
                        yesBranch: {
                            id: "b-yes-102",
                            label: "Yes",
                            childQuestions: [],
                            hasDiagnosis: true,
                            diagnosis: {
                                whatsHappening: "Loose wiring connection at probe junction box.",
                                recommendedFix: "Tighten terminal screws and re-seat probe cable connector.",
                            },
                        },
                        noBranch: {
                            id: "b-no-102",
                            label: "No",
                            childQuestions: [],
                            hasDiagnosis: true,
                            diagnosis: {
                                whatsHappening: "Faulty probe sensing element or defective PCB channel.",
                                recommendedFix: "Replace TLS probe sensor module and recalibrate tank length.",
                            },
                        },
                    },
                ],
                hasDiagnosis: false,
                diagnosis: { whatsHappening: "", recommendedFix: "" },
            },
            noBranch: {
                id: "b-no-101",
                label: "No",
                childQuestions: [],
                hasDiagnosis: true,
                diagnosis: {
                    whatsHappening: "Probe configuration mismatch in tank setup system.",
                    recommendedFix: "Open tank setup menu and re-assign probe channel settings.",
                },
            },
        },
    ],
};
