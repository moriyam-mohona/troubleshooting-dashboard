import { baseApi } from "@/redux/api/baseApi";

const decisionTreeApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getDecisionTreeBySubCategory: builder.query({
            query: (subCategoryId) => ({
                url: `/decision-tree/subcategories/${subCategoryId}`,
                method: "GET",
            }),
            providesTags: ["category"],
        }),
        createDecisionTree: builder.mutation({
            query: ({ subCategoryId, data }) => ({
                url: `/decision-tree/subcategories/${subCategoryId}`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["category"],
        }),
        toggleDecisionTreeDraftStatus: builder.mutation({
            query: ({ subCategoryId, isDraft }) => ({
                url: `/decision-tree/subcategories/${subCategoryId}/status`,
                method: "PATCH",
                body: { isDraft },
            }),
            invalidatesTags: ["category"],
        }),
    }),
});

export const {
    useGetDecisionTreeBySubCategoryQuery,
    useCreateDecisionTreeMutation,
    useToggleDecisionTreeDraftStatusMutation,
} = decisionTreeApi;
