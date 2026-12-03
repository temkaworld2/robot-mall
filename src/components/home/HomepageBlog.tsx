import { ArrowRight } from "lucide-react";
import { BlogCard } from "@/components/blog/BlogCard";
import { Link } from "@/i18n/routing";
import { getBlogPosts } from "@/lib/blog-posts";

export function HomepageBlog({ locale }: { locale: string }) {
  const posts = getBlogPosts(locale).slice(0, 3);
  const isMn = locale === "mn";

  return (
    <section id="home-blog" data-scroll-section data-scroll-theme="light" className="home-blog-section">
      <div className="container">
        <div className="home-blog-heading">
          <div>
            <p>{isMn ? "Блог" : "Blog"}</p>
            <h2>{isMn ? "Зөвлөгөө, мэдээлэл" : "Tips and insights"}</h2>
          </div>
          <Link href="/blog">{isMn ? "Бүх нийтлэл" : "All articles"}<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="home-blog-grid">
          {posts.map((post) => <BlogCard key={post.slug} post={post} locale={locale} />)}
        </div>
      </div>
    </section>
  );
}
