// baseApi.ts
import {
  createApi,
  fetchBaseQuery,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { RootState } from "../store";
import { logout, setUser } from "../features/auth/authSlice";
import Swal from "sweetalert2";

/* ----------------------------------------------
 * 🔐 Base Query (Adds Access Token Automatically)
 * ---------------------------------------------- */
const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "", // fallback
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const access_token = (getState() as RootState)?.auth?.access_token ?? null;

    headers.set("accept", "application/json");

    if (access_token) {
      headers.set("Authorization", `Bearer ${access_token}`);
    }

    return headers;
  },
});

/* ---------------------------------------------------------
 * 🔄 Refresh Token Handler (Auto Refresh + Retry Original)
 * --------------------------------------------------------- */
const baseQueryWithRefreshToken: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // Handle Unauthorized
  if (result.error?.status === 401) {
    try {
      const state = api.getState() as RootState;
      const refreshToken = state?.auth?.refresh_token ?? null;

      // 🚫 No refresh token? Force logout safely
      if (!refreshToken) {
        api.dispatch(logout());
        Swal.fire({
          icon: "error",
          title: "Session Expired",
          text: "Please login again to continue",
        });
        // signOut();
        return result;
      }

      // 🌐 Try refreshing token
      const res = await fetch(
        // `${process.env.NEXT_PUBLIC_API_URL ?? ""}/auth/refresh-token`,
        `${process.env.NEXT_PUBLIC_API_URL ?? ""}/auth/refresh-token`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken }), // Send in body as backend expect
        },
      );

      const data = await res.json().catch(() => null);

      if (data?.success) {
        const user = state?.auth?.user ?? null;
        const newAccessToken = data?.data?.accessToken ?? "";
        const newRefreshToken = data?.data?.refreshToken ?? refreshToken;


        // 🎯 Update Redux with new token but keep user intact
        api.dispatch(
          setUser({
            user,
            access_token: newAccessToken,
            refresh_token: newRefreshToken,
          }),
        );

        //   // 🔁 Retry original request with fresh token
        result = await baseQuery(args, api, extraOptions);
      } else {
        // ❌ Refresh failed → logout with SweetAlert
        Swal.fire({
          icon: "error",
          title: "Session Expired",
          text: "Please login again to continue",
          showConfirmButton: false,
          showCancelButton: true,
          cancelButtonText: "Stay Logged Out",
        }).then((response) => {
          if (response.isConfirmed || response.isDismissed) {
            api.dispatch(logout());
            // signOut();
          }
        });
      }
    } catch (error) {
      console.error("🔥 Error during token refresh:", error);
    }
  }

  return result;
};

/* ----------------------------------------------------
 * 🔧 Types – Completely Safe + Prevents Implicit "any"
 * ---------------------------------------------------- */

export const apiTags = ["user", "category", "user-question"] as const;

export type ApiTagTypes = (typeof apiTags)[number];

/* ----------------------------------------------
 * 🧩 Base API Slice (Dynamic Tag System)
 * ---------------------------------------------- */
export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: baseQueryWithRefreshToken,
  tagTypes: apiTags, // typed + safe
  endpoints: () => ({}),
});
