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
        getAllBookings: builder.query({
            query: (queryData) => {
                const queryParams = createQueryParams(queryData);
                return {
                    url: `/booking/admin/all-bookings${queryParams}`,
                    method: "GET",
                };
            },
            providesTags: ["booking"],
        }),
        getSingleBooking: builder.query({
            query: (id) => {
                return {
                    url: `/booking/${id}`,
                    method: "GET",
                };
            },
            providesTags: ["booking"],
        }),
        updateBookingStatus: builder.mutation({
            query: ({ bookingId, data }) => {
                return {
                    url: `/booking/${bookingId}`,
                    method: "PATCH",
                    body: data,
                };
            },
            invalidatesTags: ["booking"],
        }),
        getAllUsers: builder.query({
            query: (queryData) => {
                const queryParams = createQueryParams(queryData);
                return {
                    url: `/auth/users${queryParams}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        getSingleUser: builder.query({
            query: (id) => {
                return {
                    url: `/auth/users/${id}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        getPhotosOfCLient: builder.query({
            query: (id) => {
                return {
                    url: `/upload/photos/${id}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        uploadPhotoForClient: builder.mutation({
            query: ({ id, data }) => {
                return {
                    url: `/upload/photo/${id}`,
                    method: "POST",
                    body: data,
                };
            },
            invalidatesTags: ["user"],
        }),
        getVideosOfCLient: builder.query({
            query: (id) => {
                return {
                    url: `/upload/videos/${id}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        uploadVideoForClient: builder.mutation({
            query: ({ id, data }) => {
                return {
                    url: `/upload/video/${id}`,
                    method: "POST",
                    body: data,
                };
            },
            invalidatesTags: ["user"],
        }),
        getBookingListOfUser: builder.query({
            query: (id) => {
                return {
                    url: `/booking/admin/user/${id}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        getPaymentListOfUser: builder.query({
            query: (id) => {
                return {
                    url: `/payment/admin/user/${id}`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),

        // Coach Info's 
        getCoachProfile: builder.query({
            query: () => {
                return {
                    url: `/coach`,
                    method: "GET",
                };
            },
            providesTags: ["user"],
        }),
        updateCoachProfile: builder.mutation({
            query: (data) => {
                return {
                    url: `/coach`,
                    method: "PATCH",
                    body: data,
                };
            },
            invalidatesTags: ["user"],
        }),
        uploadCoachImage: builder.mutation({
            query: (data) => {
                return {
                    url: `/upload/coach-image`,
                    method: "POST",
                    body: data,
                };
            },
            invalidatesTags: ["user"],
        }),
    }),
});

export const {
    useGetAdminStatesQuery,
    useGetAllBookingsQuery,
    useGetSingleBookingQuery,
    useUpdateBookingStatusMutation,
    useGetAllUsersQuery,
    useGetSingleUserQuery,
    useGetPhotosOfCLientQuery,
    useUploadPhotoForClientMutation,
    useGetVideosOfCLientQuery,
    useUploadVideoForClientMutation,
    useGetBookingListOfUserQuery,
    useGetPaymentListOfUserQuery,
    useGetCoachProfileQuery,
    useUpdateCoachProfileMutation,
    useUploadCoachImageMutation,
} = adminApi;
