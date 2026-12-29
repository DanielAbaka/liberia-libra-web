import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { blogPostPath, getBlogPostBySlug } from "../data/blogPosts.js";
import { SITE_URL } from "../data/pageMeta.js";
import { NotFoundPage } from "./NotFoundPage.jsx";

export function BlogPostPage() {
  const { slug } = useParams();
  const post = getBlogPostBySlug(slug || "");
  const [copied, setCopied] = useState(false);

  if (!post) return <NotFoundPage />;

  const shareUrl = `${SITE_URL}${blogPostPath(post)}`;
  const shareText = `${post.title} — Liberia Libra Incorporated`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <p className="text-sm">
          <Link
            to="/blog"
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            ← All blog posts
          </Link>
        </p>
        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-[#5a7a2e]">
          {post.track}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          {post.title}
        </h1>
        <time className="mt-2 block text-sm text-neutral-500">{post.date}</time>
        <img
          src={post.image}
          alt={post.title}
          className="mt-6 aspect-video w-full rounded-2xl object-cover"
        />
        <p className="mt-6 text-sm leading-relaxed text-neutral-700 sm:text-base">
          {post.details}
        </p>

        <div className="mt-8 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5">
          <h2 className="text-sm font-semibold text-[#1a1a4b]">Share this post</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center rounded-full bg-[var(--color-ll-accent)] px-4 text-sm font-semibold text-white no-underline hover:brightness-110"
            >
              WhatsApp
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center rounded-full border border-neutral-300 bg-white px-4 text-sm font-semibold text-[#1a1a4b] no-underline hover:bg-neutral-50"
            >
              Facebook
            </a>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex min-h-10 items-center rounded-full border border-neutral-300 bg-white px-4 text-sm font-semibold text-[#1a1a4b] hover:bg-neutral-50"
            >
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
