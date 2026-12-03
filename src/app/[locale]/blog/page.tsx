import { BlogCard } from "@/components/blog/BlogCard";
import { getBlogPosts } from "@/lib/blog-posts";

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  const isMn = locale === "mn";
  const posts = getBlogPosts(locale);

  return (
    <main className="blog-listing-page">
      <div className="container">
        <header className="blog-listing-header">
          <p>{isMn ? "ROBOT MALL БЛОГ" : "ROBOT MALL BLOG"}</p>
          <h1>{isMn ? "Зөвлөгөө, мэдээлэл" : "Tips and insights"}</h1>
          <span>{isMn ? "Ухаалаг төхөөрөмжийн сонголт, арчилгаа, хэрэглээний зөвлөгөө болон шинэ бүтээгдэхүүний мэдээлэл." : "Product guidance, care tips, practical advice, and the latest Robot Mall insights."}</span>
        </header>

        <section className="blog-listing-grid" aria-label={isMn ? "Нийтлэлүүд" : "Articles"}>
          {posts.map((post) => <BlogCard key={post.slug} post={post} locale={locale} />)}
        </section>
      </div>
    </main>
  );
}
