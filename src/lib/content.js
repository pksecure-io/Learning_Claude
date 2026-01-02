const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const { marked } = require("marked");
const sanitizeHtml = require("sanitize-html");

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

function listMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join(dir, f));
}

function safeSlugFromFilename(filePath) {
  return path.basename(filePath).replace(/\.md$/i, "");
}

function sanitizeRenderedHtml(html) {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2", "h3"]),
    allowedAttributes: {
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      "*": ["class"]
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true)
    }
  });
}

function parseBlogPostFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);

  const slug = safeSlugFromFilename(filePath);
  const title = String(parsed.data?.title || slug);
  const description = String(parsed.data?.description || "");
  const date = String(parsed.data?.date || "");

  const html = sanitizeRenderedHtml(marked.parse(parsed.content));
  const excerpt = description || parsed.content.trim().slice(0, 180) + (parsed.content.length > 180 ? "…" : "");

  return {
    slug,
    title,
    description,
    date,
    html,
    excerpt
  };
}

function getAllBlogPosts() {
  const files = listMarkdownFiles(BLOG_DIR);
  const posts = files.map(parseBlogPostFile);
  // newest-ish first; if no date, keep stable by title
  posts.sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  return posts;
}

function getBlogPostBySlug(slug) {
  const filePath = path.join(BLOG_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;
  return parseBlogPostFile(filePath);
}

module.exports = { getAllBlogPosts, getBlogPostBySlug };


