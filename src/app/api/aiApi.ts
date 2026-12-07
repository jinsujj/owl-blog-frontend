import { api } from './lib/axios-client';


// 실패(401 로그인 필요, 503 요약 큐 장애 등)는 호출한 화면이 알 수 있도록 그대로 던진다
export const summaryBlog = async(blogId: number): Promise<void> =>{
    await api.post(`/ai/summary/${blogId}`);
}