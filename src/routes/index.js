const express = require("express");

function indexRouter() {
  const router = express.Router();

  router.get("/", (req, res) => {
    res.render("pages/home", {
      pageTitle: "Shinobi",
      metaDescription: "Shinobi: a components + blog site for learning AI agents and Node.js web development."
    });
  });

  router.get("/components", (req, res) => {
    res.render("pages/components", {
      pageTitle: "Components Preview",
      metaDescription: "Preview UI components: typography, themes, interactive components, and patterns."
    });
  });

  router.get("/about", (req, res) => {
    res.render("pages/about", {
      pageTitle: "About",
      metaDescription: "About Shinobi"
    });
  });

  return router;
}

module.exports = { indexRouter };


