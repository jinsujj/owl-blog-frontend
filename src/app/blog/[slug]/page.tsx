import { getBlogById } from "@/app/api/blogApi";
import { NotPublishedPage } from "./NotPublishedPage";
import BlogDetail from "./BlogDetail";
import type { Metadata } from "next";


const SITE_URL = "https://owl-dev.me";

// 저장된 시각은 시간대 표기 없는 UTC라서 Z를 붙인다.
const toIsoUtc = (value?: string) => (value && !/([zZ]|[+-]\d\d:?\d\d)$/.test(value) ? `${value}Z` : value);

// cache 
const getPostBySlug = async (slug: string) => {
  return await getBlogById(slug);
};

export interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({params}: BlogDetailPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const post = await getPostBySlug(resolvedParams.slug);

  if (!post) {
    return {
      title: "게시글을 찾을 수 없습니다",
      description: "존재하지 않는 글입니다.",
    };
  }

  const url = `${SITE_URL}/blog/${resolvedParams.slug}`;
  return {
    title: post.title || 'title',
    description:
      post.summary || post.content?.blocks?.toString()?.slice(0, 100),
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.summary || post.title,
      url,
      images: [
        {
          url:
            post.thumbnailUrl || `${SITE_URL}/img/owl.svg`,
          width: 800,
          height: 600,
        },
      ],
    },
  };
}

export default async function BlogDetailPage({params}: BlogDetailPageProps) {
  const resolvedParams = await params;
  const post = await getPostBySlug(resolvedParams.slug);

  if (!post) {
    return <NotPublishedPage />;
  }

  // 검색엔진에 블로그 글이라는 것과 작성일·썸네일을 알려주는 구조화 데이터
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary || undefined,
    image: post.thumbnailUrl ? [post.thumbnailUrl] : undefined,
    datePublished: toIsoUtc(post.publishedAt || post.createdAt),
    dateModified: toIsoUtc(post.updatedAt || post.publishedAt || post.createdAt),
    author: { "@type": "Person", name: "jinsujj", url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${resolvedParams.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <BlogDetail post={post} />
    </>
  );
}
