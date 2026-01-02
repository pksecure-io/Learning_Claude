const express = require("express");
const { param, validationResult } = require("express-validator");
const { getAllBlogPosts, getBlogPostBySlug } = require("../lib/content");

function blogRouter({ logger }) {
  const router = express.Router();

  router.get("/blog", (req, res) => {
    const posts = getAllBlogPosts();
    res.render("pages/blog/index", {
      pageTitle: "Blog",
      metaDescription: "Shinobi blog posts about AI agents, coding workflows, and Node.js.",
      posts
    });
  });

  router.get(
    "/blog/:slug",
    [param("slug").matches(/^[a-z0-9-]+$/).withMessage("Invalid slug")],
    (req, res) => {
      const result = validationResult(req);
      if (!result.isEmpty()) {
        logger.info("security.invalid_blog_slug", {
          requestId: req.requestId,
          ip: req.ip,
          attemptedSlug: req.params.slug,
          errors: result.array()
        });
        return res.status(400).render("pages/error", {
          pageTitle: "Bad Request",
          metaDescription: "Bad request.",
          statusCode: 400,
          message: "Invalid blog post slug."
        });
      }

      const post = getBlogPostBySlug(req.params.slug);
      if (!post) {
        return res.status(404).render("pages/404", {
          pageTitle: "Not Found",
          metaDescription: "Not found."
        });
      }

      return res.render("pages/blog/post", {
        pageTitle: post.title,
        metaDescription: post.description || `Blog post: ${post.title}`,
        post
      });
    }
  );

  return router;
}

module.exports = { blogRouter };


