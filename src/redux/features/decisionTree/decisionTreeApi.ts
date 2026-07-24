import { baseApi } from "@/redux/api/baseApi";

const decisionTreeApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createDecisionTree: builder.mutation({
            query: ({ subCategoryId, data }) => ({
                url: `/decision-tree/subcategories/${subCategoryId}`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["category"],
        }),
    }),
});

export const {
    useCreateDecisionTreeMutation,
} = decisionTreeApi;
