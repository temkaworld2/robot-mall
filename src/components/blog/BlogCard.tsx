import { ArrowRight } from "lucide-react";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { formatBlogDate, type BlogPost } from "@/lib/blog-posts";

type BlogCardProps = {
  post: BlogPost;
  locale: string;
};

export function BlogCard({ post, locale }: BlogCardProps) {
  return (
    <article className="blog-card">
      <Link href={`/blog/${post.slug}`} className="blog-card-link" aria-label={post.title}>
        <span className="blog-card-image">
          <Image src={post.coverImage} alt={post.title} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        </span>
        <span className="blog-card-content">
          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, locale)}</time>
          <strong>{post.title}</strong>
          <span className="blog-card-excerpt">{post.excerpt}</span>
          <span className="blog-card-more">{locale === "en" ? "Read more" : "Дэлгэрэнгүй"}<ArrowRight size={15} aria-hidden="true" /></span>
        </span>
      </Link>
    </article>
  );
}
