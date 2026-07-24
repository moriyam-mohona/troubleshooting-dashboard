import { baseApi } from "@/redux/api/baseApi";
import { createQueryParams } from "@/utils/paramsFuntion";

const userQuestionApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllUserQuestions: builder.query({
            query: (queryData) => {
                const queryParams = createQueryParams(queryData);
                return {
                    url: `/user-questions${queryParams}`,
                    method: "GET",
                };
            },
            providesTags: ["user-question"],
        }),
        sendReply: builder.mutation({
            query: ({questionId, data }) => {
                return {
                    url: `/user-questions/${questionId}/reply`,
                    method: "POST",
                    body: data,
                };
            },
            invalidatesTags: ["user-question"],
        })
    }),
});

export const {
    useGetAllUserQuestionsQuery,
    useSendReplyMutation,
} = userQuestionApi;
