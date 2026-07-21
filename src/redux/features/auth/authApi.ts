import { baseApi } from "@/redux/api/baseApi";
import { createQueryParams } from "@/utils/paramsFuntion";

const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (userInfo) => {
        return {
          url: "/auth/login",
          method: "POST",
          body: userInfo,
        };
      },
      invalidatesTags: ["user"],
    }),
    getMe: builder.query({
      query: ({ accessToken }: { accessToken?: string }) => {
        if (accessToken) {
          return {
            url: "/auth/me",
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            credentials: "include",
          };
        }
        return {
          url: "/auth/me",
          method: "GET",
        };
      },
      providesTags: ["user"],
    }),
    changePassword: builder.mutation({
      query: (userInfo) => {
        return {
          url: "/auth/change-password",
          method: "POST",
          body: userInfo,
        };
      },
      invalidatesTags: ["user"],
    }),
    updateUserStatus: builder.mutation({
      query: ({ userId, status }) => {
        return {
          url: `/user/${userId}/status`,
          method: "PATCH",
          body: { status },
        };
      },
      invalidatesTags: ["user"],
    }),
    getSingleUserDetails: builder.query({
      query: (userId) => {
        return {
          url: `/users/${userId}/detail`,
          method: "GET",
        };
      },
      providesTags: ["user"],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useChangePasswordMutation,
  useUpdateUserStatusMutation,
  useGetSingleUserDetailsQuery,
} = authApi;
