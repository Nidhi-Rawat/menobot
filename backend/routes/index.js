const express = require("express");
const { requireUser, blockDemoWrites } = require("../middleware/auth");
const { query } = require("../config/db");
const auth = require("../controllers/authController");
const cycles = require("../controllers/cycleController");
const symptoms = require("../controllers/symptomController");
const recommendations = require("../controllers/recommendationController");
const chat = require("../controllers/chatController");

const router = express.Router();

// Public routes
router.get("/health", async (req, res) => {
  await query("SELECT 1");
  res.json({ status: "ok" });
});
router.post("/auth/register", auth.register);
router.post("/auth/login", auth.login);
router.post("/auth/logout", auth.logout);

// Everything below needs a logged-in user
router.use(requireUser, blockDemoWrites);

router.get("/auth/me", auth.me);
router.put("/profile", auth.updateProfile);
router.delete("/profile", auth.deleteAccount);
router.post("/setup", auth.finishSetup);
router.put("/ai-consent", auth.setAiConsent);

router.get("/cycles", cycles.list);
router.post("/cycles", cycles.create);
router.get("/cycles/calendar", cycles.calendar);
router.put("/cycles/:id", cycles.update);
router.delete("/cycles/:id", cycles.remove);

router.get("/symptoms", symptoms.list);
router.post("/symptoms", symptoms.save);
router.delete("/symptoms/:id", symptoms.remove);
router.get("/flow", symptoms.listFlow);
router.post("/flow", symptoms.saveFlow);

router.get("/recommendations", recommendations.get);
router.get("/meals", recommendations.getMeals);
router.post("/insights/explain", recommendations.explainInsights);
router.post("/pcos", recommendations.savePcos);

router.get("/chat", chat.list);
router.post("/chat", chat.send);
router.delete("/chat", chat.clear);

module.exports = router;
