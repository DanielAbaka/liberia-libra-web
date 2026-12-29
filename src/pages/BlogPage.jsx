import { Link } from "react-router-dom";
import { BLOG_POSTS, blogPostPath } from "../data/blogPosts.js";

export function BlogPage() {
  return (
    <div className="min-h-[50vh] overflow-x-hidden px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[1120px]">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Student training activities blog
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          Weekly highlights, practical milestones, and classroom outcomes from each
          training track.
        </p>

        <ul className="mt-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[480px]:gap-5 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <li
              key={post.id}
              className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm"
            >
              <img
                src={post.image}
                alt={post.title}
                className="aspect-video w-full object-cover"
                loading="lazy"
              />
              <div className="p-4 min-[480px]:p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-neutral-700 min-[400px]:text-xs">
                    {post.track}
                  </span>
                  <time className="text-xs text-neutral-500">{post.date}</time>
                </div>
                <h2 className="mt-3 text-base font-semibold leading-snug text-neutral-900 sm:text-lg">
                  {post.title}
                </h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {post.summary}
                </p>
                <Link
                  to={blogPostPath(post)}
                  className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-[var(--color-ll-accent)] no-underline hover:underline"
                >
                  Read post →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
