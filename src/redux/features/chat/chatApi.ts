import { baseApi } from "@/redux/api/baseApi";
import { createQueryParams } from "@/utils/paramsFuntion";

const chatApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllChatConversations: builder.query({
            query: () => {
                return {
                    url: `/chat/conversation`,
                    method: "GET",
                };
            },
            providesTags: ["booking"],
        }),

        getChatMessages: builder.query({
            query: ({ conversationId, limit }) => {
                return {
                    url: `/chat/messages/${conversationId}`,
                    method: "GET",
                    params: limit ? { limit } : undefined,
                };
            },
            providesTags: ["booking"],
        }),
    }),
});

export const {
    useGetAllChatConversationsQuery,
    useGetChatMessagesQuery,
} = chatApi;
