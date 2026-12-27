import { api } from "./lib/axios-client";

export interface CoordinateVO {
	blogTitle: string;
	blogId: string;
	country: string;
	city: string;
	ip: string;
	createdAt: string;
	lat: string;
	lon: string;
	isp?: string | null;
	// 브라우저가 직접 알린 방문에만 있다. 없으면 봇이 섞여 있던 예전 방식의 기록이다
	userAgent?: string | null;
	referrer?: string | null;
  }

// 글 화면이 브라우저에서 실행됐을 때 부른다. 서버에서 글을 가져올 때 세면 봇이 방문으로 잡힌다
export const recordVisit = async (blogId: number): Promise<void> => {
	try {
		await api.post(`/blogs/${blogId}/visits`, { referrer: document.referrer });
	} catch (error) {
		console.error("Error recording visit:", error);
	}
};

export const getVisitorCoordinatesHistory = async (
	from: string,
	to: string,
	ipAddress?: string
  ): Promise<CoordinateVO[] | undefined> => {
	try {
	  const response = await api.get(`/visitor/coordinate/history`, {
		params: {from,to,...(ipAddress ? { ip: ipAddress } : {}),
		  },
	  });
  
	  return response.status === 200 ? response.data : undefined;
	} catch (error) {
	  console.error("Error fetching visitor coordinates history:", error);
	  return undefined;
	}
  };

export const getTodayVisitorCount = async() : Promise<number | undefined> => {
	try{
		const response = await api.get(`/visitor/todayCnt`);
		return response.status === 200 ? response.data : undefined;
	}
	catch(error){
		console.error("Error fetching today's user visitor count:",error);
		return undefined;
	}
}

export const getTotalVisitorCount = async(): Promise<number | undefined> => {
	try{
		const response = await api.get(`/visitor/totalCnt`);
		return response.status === 200 ? response.data : undefined;
	}
	catch(error){
		console.error("Error fetching total visitor count:", error);
	}
}
