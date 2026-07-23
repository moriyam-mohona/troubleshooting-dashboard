import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { RootState } from "@/redux/store";
import { logout } from "@/redux/features/auth/authSlice";
import Swal from "sweetalert2";

const decodeTokenExpiration = (token: string): number => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp * 1000; // Convert seconds to milliseconds
  } catch {
    return 0;
  }
};

const MAX_TIMEOUT_MS = 2147483647; // 32-bit signed int max (~24.8 days)

export const useRefreshTokenExpirationMonitor = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const refreshToken = useSelector(
    (state: RootState) => state.auth?.refresh_token,
  );
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!refreshToken) {
      return;
    }

    const scheduleTimeout = () => {
      const expirationTime = decodeTokenExpiration(refreshToken);
      const now = Date.now();
      const timeUntilExpiration = expirationTime - now;

      // If already expired, logout immediately
      if (timeUntilExpiration <= 0) {
        console.error("❌ Refresh token is already expired!");
        dispatch(logout());
        Swal.fire({
          icon: "warning",
          title: "Session Expired",
          text: "Your session has expired. Please login again.",
        });
        router.push("/");
        return;
      }

      // Safe delay capped at MAX_TIMEOUT_MS to prevent 32-bit overflow
      const delay = Math.min(timeUntilExpiration, MAX_TIMEOUT_MS);

      timerRef.current = setTimeout(() => {
        if (Date.now() >= expirationTime) {
          console.error("⏰ Refresh token expired, logging out...");
          dispatch(logout());
          Swal.fire({
            icon: "warning",
            title: "Refresh Token Session Expired",
            text: "Your session has expired. Please login again.",
          });
          router.push("/");
        } else {
          // Timer fired after 24.8 days but token isn't expired yet, schedule remaining duration
          scheduleTimeout();
        }
      }, delay);
    };

    scheduleTimeout();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [refreshToken, dispatch, router]);
};
