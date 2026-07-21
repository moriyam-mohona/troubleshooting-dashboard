import { SerializedError } from "@reduxjs/toolkit";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";

/**
 * Safely extracts a readable error message from RTK Query or JS errors
 */
export const getErrorMessage = (error: unknown): string => {
  const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

  // RTK Query - FetchBaseQueryError
  if (typeof error === "object" && error !== null && "status" in error) {
    const fetchError = error as FetchBaseQueryError;

    const data = fetchError?.data as { message?: string } | string | undefined;

    if (typeof data === "string") {
      return data;
    }

    if (typeof data === "object" && data?.message) {
      return data.message;
    }

    return `Request failed with status ${fetchError?.status}`;
  }

  // RTK Query - SerializedError
  if (typeof error === "object" && error !== null && "message" in error) {
    const serializedError = error as SerializedError;
    return serializedError?.message ?? FALLBACK_MESSAGE;
  }

  // Native JS Error
  if (error instanceof Error) {
    return error.message;
  }

  // Absolute fallback – app will never crash
  return FALLBACK_MESSAGE;
};
