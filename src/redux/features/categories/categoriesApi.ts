import { baseApi } from "@/redux/api/baseApi";
import { createQueryParams } from "@/utils/paramsFuntion";

const categoriesApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllCategories: builder.query({
            query: (queryData) => {
                const queryParams = createQueryParams(queryData);
                return {
                    url: `/categories${queryParams}`,
                    method: "GET",
                };
            },
            providesTags: ["category"],
        }),
        createCategory: builder.mutation({
            query: (data) => ({
                url: "/categories",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["category"],
        }),
        getSingleCategoryDetails: builder.query({
            query: (id) => ({
                url: `/categories/${id}`,
                method: "GET",
            }),
            providesTags: ["category"],
        }),
        updateCategory: builder.mutation({
            query: ({ id, data }) => ({
                url: `/categories/${id}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: ["category"],
        }),
        deleteCategory: builder.mutation({
            query: (id) => {
                const targetId = typeof id === "object" && id !== null ? id.id : id;
                return {
                    url: `/categories/${targetId}`,
                    method: "DELETE",
                };
            },
            invalidatesTags: ["category"],
        }),
    }),
});

export const {
    useGetAllCategoriesQuery,
    useCreateCategoryMutation,
    useGetSingleCategoryDetailsQuery,
    useUpdateCategoryMutation,
    useDeleteCategoryMutation,
} = categoriesApi;
