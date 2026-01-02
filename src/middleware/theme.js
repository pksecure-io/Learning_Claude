const { body, validationResult } = require("express-validator");

const THEME_COOKIE = "shinobi_theme";

function themeLocals() {
  return function themeLocalsMiddleware(req, res, next) {
    const cookieTheme = req.cookies?.[THEME_COOKIE];
    const theme = cookieTheme === "dark" ? "dark" : "light";
    res.locals.theme = theme;
    res.locals.themeCookieName = THEME_COOKIE;
    next();
  };
}

const validateThemeChange = [
  body("theme").isIn(["light", "dark"]).withMessage("Invalid theme")
];

function themeChangeHandler({ logger }) {
  return function themeChange(req, res) {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      logger.info("security.invalid_theme_change", {
        requestId: req.requestId,
        ip: req.ip,
        errors: result.array()
      });
      return res.status(400).json({ ok: false, errors: result.array() });
    }

    const theme = req.body.theme;
    res.cookie(THEME_COOKIE, theme, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure
    });
    return res.json({ ok: true, theme });
  };
}

module.exports = { themeLocals, validateThemeChange, themeChangeHandler, THEME_COOKIE };


