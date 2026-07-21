import { io, Socket } from "socket.io-client";

let socket: Socket;

export const getSocket = () => {
    if (!socket) {
        let url = process.env.NEXT_PUBLIC_SOCKET_URL || "";
        // Clean URL to extract origin domain if /api/v1 is appended
        if (url.includes("/api/v1")) {
            try {
                url = new URL(url).origin;
            } catch (e) {
                url = url.split("/api/v1")[0];
            }
        }
        socket = io(url, {
            transports: ["websocket"],
            withCredentials: true,
            autoConnect: false, // Managed manually in component mounts
        });
    }

    return socket;
};