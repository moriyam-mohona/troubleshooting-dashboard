import { baseApi } from "@/redux/api/baseApi";
import { createQueryParams } from "@/utils/paramsFuntion";

const adminApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAdminStates: builder.query({
            query: () => {
                return {
                    url: `/auth/admin/dashboard-stats`,
                    method: "GET",
                };
            },
        }),
        getAllUsers: builder.query({
            query: (queryData) => {
                const queryParams = createQueryParams(queryData);
                return {
                    url: `/users${queryParams}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        getSingleUser: builder.query({
            query: (id) => {
                return {
                    url: `/users/${id}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        updateUserStatus: builder.mutation({
            query: (id) => {
                return {
                    url: `/users/${id}/status`,
                    method: "PATCH",
                };
            },
            invalidatesTags: ["user"],
        }),
        getDashboardSummery: builder.query({
            query: () => {
                return {
                    url: `/dashboard/summary`,
                    method: "GET",
                };
            },
        }),
        getRecentActivities: builder.query({
            query: (queryData) => {
                const queryParams = createQueryParams(queryData);
                return {
                    url: `/dashboard/recent-activities${queryParams}`,
                    method: "GET",
                };
            },
        }),
    }),
});

export const {
    useGetAdminStatesQuery,
    useGetAllUsersQuery,
    useGetSingleUserQuery,
    useUpdateUserStatusMutation,
    useGetDashboardSummeryQuery,
    useGetRecentActivitiesQuery,
} = adminApi;
