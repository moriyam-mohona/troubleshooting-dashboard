import { baseApi } from "@/redux/api/baseApi";
import { createQueryParams } from "@/utils/paramsFuntion";

const scheduleApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllAvailableSlot: builder.query({
            query: () => {
                return {
                    url: `/available-slot`,
                    method: "GET",
                };
            },
            providesTags: ["booking"],
        }),
        createAvailableSlot: builder.mutation({
            query: (data) => {
                return {
                    url: `/available-slot`,
                    method: "POST",
                    body: data,
                };
            },
            invalidatesTags: ["booking"],
        }),
        deleteAvailableSlot: builder.mutation({
            query: (id) => {
                return {
                    url: `/available-slot/${id}`,
                    method: "DELETE",
                };
            },
            invalidatesTags: ["booking"],
        }),
        updateAvailableSlot: builder.mutation({
            query: ({ id, data }) => {
                return {
                    url: `/available-slot/${id}`,
                    method: "PATCH",
                    body: data,
                };
            },
            invalidatesTags: ["booking"],
        }),
        getAvailableSchedule: builder.query({
            query: (queryData) => {
                const queryParams = createQueryParams(queryData);
                return {
                    url: `/booking/admin/schedule${queryParams}`,
                    method: "GET",
                };
            },
            providesTags: ["booking"],
        }),
    }),
});

export const {
    useGetAllAvailableSlotQuery,
    useCreateAvailableSlotMutation,
    useDeleteAvailableSlotMutation,
    useUpdateAvailableSlotMutation,
    useGetAvailableScheduleQuery
} = scheduleApi;