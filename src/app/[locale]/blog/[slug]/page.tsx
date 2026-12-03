import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import Image from "@/components/common/Image";
import { BlogCard } from "@/components/blog/BlogCard";
import { BlogShareActions } from "@/components/blog/BlogShareActions";
import { Link } from "@/i18n/routing";
import { formatBlogDate, getBlogPost, getBlogPosts, getBlogPostSlugs } from "@/lib/blog-posts";

export function generateStaticParams() {
  return getBlogPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getBlogPost(locale, slug);
  return post ? { title: `${post.title} | ROBOT MALL`, description: post.excerpt } : {};
}

export default async function BlogDetailPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  const post = getBlogPost(locale, slug);
  if (!post) notFound();
  const isMn = locale === "mn";
  const related = getBlogPosts(locale).filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <main className="blog-detail-page">
      <article className="blog-article">
        <header className="blog-article-header container">
          <Link href="/blog" className="blog-back-link"><ArrowLeft size={16} aria-hidden="true" />{isMn ? "Блог" : "Blog"}</Link>
          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, locale)}</time>
          <h1>{post.title}</h1>
          <p>{post.excerpt}</p>
        </header>

        <div className="blog-article-cover container">
          <Image src={post.coverImage} alt={post.title} fill priority sizes="(min-width: 1280px) 1120px, 100vw" className="object-cover" />
        </div>

        <div className="blog-article-body">
          {post.content.map((block, index) => {
            if (block.type === "heading") return <h2 key={`${block.type}-${index}`}>{block.text}</h2>;
            if (block.type === "paragraph") return <p key={`${block.type}-${index}`}>{block.text}</p>;
            if (block.type === "list") return <ul key={`${block.type}-${index}`}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
            return (
              <figure key={`${block.type}-${index}`} className="blog-content-image">
                <Image src={block.src} alt={block.alt} fill sizes="(min-width: 768px) 760px, 100vw" className="object-contain" />
              </figure>
            );
          })}
          <BlogShareActions title={post.title} locale={locale} />
        </div>
      </article>

      <section className="blog-related-section">
        <div className="container">
          <div className="blog-related-heading">
            <h2>{isMn ? "Холбоотой нийтлэлүүд" : "Related articles"}</h2>
            <Link href="/blog">{isMn ? "Бүх нийтлэл →" : "All articles →"}</Link>
          </div>
          <div className="blog-listing-grid">
            {related.map((item) => <BlogCard key={item.slug} post={item} locale={locale} />)}
          </div>
        </div>
      </section>
    </main>
  );
}
