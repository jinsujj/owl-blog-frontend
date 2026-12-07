import { addSeriesToBlog, createSeries, deleteSeries, getBlogBySeries, getBlogSummary, getSeries, Post, Series } from "@/app/api/blogApi";
import { useSelector } from "@/app/store";
import { useEffect, useState } from "react"
import { HiTrash } from "react-icons/hi2";
import styled from "styled-components";
import ListView from "./ListView";
import { tone } from "@/app/styles/palette";

interface StyledProps {
	$isDark: boolean;
}

const SeriesContainer = styled.div`
  width: 100%;
  max-width: 980px;
  margin: 0 auto;
`;

const SeriesItem = styled.div<StyledProps>`
  border-bottom: 1px solid ${(props) => tone(props.$isDark).border};
	color: ${(props: StyledProps) => tone(props.$isDark).text};
`;

const SeriesTitle = styled.h3<StyledProps>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  padding: 20px 4px;
  cursor: pointer;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: ${(props) => tone(props.$isDark).text};
  transition: color 0.15s ease;

  &:hover {
    color: ${(props) => tone(props.$isDark).sub};
  }
`;

const Input = styled.input`
  padding: 8px;
  margin-right: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  width: 200px;
`;

const DeleteButton = styled.button`
  background: none;
  border: none;
  color: #dc3545;
  cursor: pointer;
  font-size: 18px;
  
  &:hover {
    color: #b02a37;
  }
`;

const Button = styled.button`
  padding: 8px 12px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  background-color: #0070f3;
  color: white;

  &:hover {
    background-color: #005bb5;
  }
`;

const Select = styled.select`
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  margin-right: 10px;
  width: 200px;
`;

const SeriesView = () => {
	const isLogged = useSelector((state) => state.auth.isLogged);
	const isDarkMode = useSelector((state) => state.common.isDark);
	const [series, setSeries] = useState<Series[]>([]);
	const [seriesMappedBlogs, setSeriesMappedBlogs] = useState<Record<string, Post[]>>({});
	const [openSeries, setOpenSeries] = useState<string | null>(null);
	const [newSeriesName, setNewSeriesName] = useState("");
	const [allBlogs, setAllBlogs] = useState<Post[]>([]);
	const [selectedBlog, setSelectedBlog] = useState<number | null>(null);
	const [selectedSeries, setSelectedSeries] = useState<string>("");


	useEffect(() => {
		const fetchSeries = async () => {
			try {
				const data = await getSeries();
				setSeries(data||[]);
			} catch (error) {
				console.error("Failed to fetch series", error);
			}
		};

		const fetchBlogs = async () => {
			try {
				const blogs = await getBlogSummary();
				setAllBlogs(blogs);
			} catch (error) {
				console.error("Failed to fetch blogs", error);
			}
		};

		const fetchSeriesMappedBlog = async () => {
			try {
				const blogsBySeries = await getBlogBySeries();
				const sortedBlogsBySeries = Object.fromEntries(
					Object.entries(blogsBySeries || {}).map(([seriesId, posts]) => [
						seriesId,
						[...posts].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
					])
				);
				setSeriesMappedBlogs(sortedBlogsBySeries || {});
			} catch (error) {
				console.error("Failed to fetch blogs", error);
			}
		};

		fetchSeries();
		fetchBlogs();
		fetchSeriesMappedBlog();
	}, []);

	const handleAddSeries = async (seriesName: string) => {
		if (!seriesName.trim()) return;
		try {
			console.log(seriesName);
			await createSeries(seriesName);
			setSeriesMappedBlogs((prev) => ({ ...prev, [seriesName]: [] })); 
			setNewSeriesName("");
		} catch (error) {
			console.error("Failed to create series", error);
		}
	};

	const handleAddSeriesToBlog = async () => {
		if (!selectedBlog || !selectedSeries) return;
		try {
			const blog = allBlogs.find((b) => b.id === selectedBlog);
			if (!blog) return;
			
			await addSeriesToBlog(selectedSeries, selectedBlog);
			setSeriesMappedBlogs((prev) => ({
				...prev,
				[selectedSeries]: [...(prev[selectedSeries] || []), blog], 
			}));
			setSelectedBlog(null);
		} catch (error) {
			console.error("Failed to add blog to series", error);
		}
	};

	const handleDeleteSeries = async (seriesName: string) => {
		if (!seriesName) return 
		if (!window.confirm(`${seriesName} 시리즈를 정말 삭제하시겠습니까?`)) return;

		try{
			const isSucceed = await deleteSeries(seriesName);
			if (isSucceed){
				setSeriesMappedBlogs((prev) => ({ ...prev, [seriesName]: [] })); 
				setSeries((prev) => prev.filter((s) => s.name !== seriesName));
				setNewSeriesName("");
			}
		}
		catch (error){
			console.error("Failed to delete series", error);
			alert("시리즈 삭제에 실패했습니다. 연결된 블로그가 있는지 확인하세요.");
		}
	}


	const toggleSeries = (seriesName: string) => {
		setOpenSeries(openSeries === seriesName ? null : seriesName);
	}

	return (
		<SeriesContainer>
			{isLogged && (
        <>
          <h3>📌 시리즈 관리</h3>
          <div>
            <Input
              type="text"
              value={newSeriesName}
              onChange={(e) => setNewSeriesName(e.target.value)}
              placeholder="새 시리즈 이름 입력"
            />
            <Button onClick={() => {handleAddSeries(newSeriesName)}}>시리즈 추가</Button>
          </div>
          <div style={{ marginTop: "20px" }}>
            <h3>블로그를 시리즈에 추가</h3>
            <Select onChange={(e) => setSelectedSeries(e.target.value)} value={selectedSeries}>
              <option value="">시리즈 선택</option>
              {series.map((data) => (
								<option key={data.name} value={data.name}>{data.name}</option>
							))}
            </Select>

            <Select onChange={(e) => setSelectedBlog(Number(e.target.value))} value={selectedBlog || ""}>
              <option value="">블로그 선택</option>
              {allBlogs.map((blog) => (
                <option key={blog.id} value={blog.id}>{blog.title}</option>
              ))}
            </Select>

            <Button onClick={() => {handleAddSeriesToBlog()}}>블로그 추가</Button>
          </div>
        </>
      )}
			{Object.keys(seriesMappedBlogs).map((seriesName) => (
				<SeriesItem $isDark={isDarkMode} key={seriesName}>
					<SeriesTitle $isDark={isDarkMode}  onClick={() => toggleSeries(seriesName)}>
						<span>{seriesName} ({seriesMappedBlogs[seriesName]?.length || 0}개)</span>
						{isLogged &&
							<DeleteButton onClick={(e) => {
								e.stopPropagation(); // 부모 클릭 이벤트 방지
								handleDeleteSeries(seriesName);
							}}>
								<HiTrash />
							</DeleteButton>
						}
					</SeriesTitle>
					{openSeries === seriesName && (
						<ul style={{ listStyle: "none", padding: 0 }}>
						<ListView posts={seriesMappedBlogs[seriesName]}/>
					</ul>
					)}
				</SeriesItem>
			))}
		</SeriesContainer>
	);
};


export default SeriesView;