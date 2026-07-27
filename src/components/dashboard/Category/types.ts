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

export interface ApiDecisionTreeBranch {
  id?: string;
  _id?: string;
  hasDiagnosis?: boolean;
  diagnosis?: {
    whatsHappening?: string;
    recommendedFix?: string;
  };
  childQuestions?: ApiDecisionTreeNode[];
}

export interface ApiDecisionTreeNode {
  id?: string;
  _id?: string;
  questionText?: string;
  yesBranch?: ApiDecisionTreeBranch;
  noBranch?: ApiDecisionTreeBranch;
}

export interface ApiCategorySubcategory {
  id?: string;
  _id?: string;
  title?: string;
  name?: string;
}

export interface ApiCategoryItem {
  id?: string;
  _id?: string;
  title?: string;
  name?: string;
  subtitle?: string;
  isSystem?: boolean;
  subcategories?: Array<string | ApiCategorySubcategory>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function transformBranchToApiPayload(
  branch: TreeBranch,
): ApiBranchPayload {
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

export function transformTreeNodesToApiPayload(
  nodes: TreeNode[],
): ApiNodePayload[] {
  if (!Array.isArray(nodes)) return [];
  return nodes.map((node) => ({
    questionText: node.questionText || "",
    yesBranch: transformBranchToApiPayload(node.yesBranch),
    noBranch: transformBranchToApiPayload(node.noBranch),
  }));
}

export function transformApiBranchToTreeBranch(
  apiBranch: ApiDecisionTreeBranch | null | undefined,
  label: "Yes" | "No",
  parentId: string,
): TreeBranch {
  const time = Math.floor(Math.random() * 100000);
  const branchId =
    apiBranch?._id ||
    apiBranch?.id ||
    `b-${label.toLowerCase()}-${parentId}-${time}`;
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

export function transformApiPayloadToTreeNodes(
  apiNodes: ApiDecisionTreeNode[],
): TreeNode[] {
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

export function extractTreeNodesFromResponse(
  res: unknown,
): ApiDecisionTreeNode[] {
  if (!res) return [];
  const data = isRecord(res) ? res.data : undefined;
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (isRecord(data) && Array.isArray(data.treeNodes))
    return data.treeNodes as ApiDecisionTreeNode[];
  if (
    isRecord(data) &&
    isRecord(data.data) &&
    Array.isArray(data.data.treeNodes)
  ) {
    return data.data.treeNodes as ApiDecisionTreeNode[];
  }
  if (isRecord(data) && Array.isArray(data.nodes))
    return data.nodes as ApiDecisionTreeNode[];
  return [];
}
