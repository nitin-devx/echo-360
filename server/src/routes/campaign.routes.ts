
import { Router } from "express";

import { campaignController } from "../controllers/campaign.controller.js";
import { recommendationController } from "../controllers/recommendation.controller.js";
import { assetController } from "../controllers/asset.controller.js";
import { auditController } from "../controllers/audit.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = Router();

// Every campaign endpoint requires authentication.
router.use(authenticate);
router.use(authorize("marketing"));
// Campaign APIs
router.post(
  "/",
  authorize("marketing"),
  campaignController.createCampaign
);
router.get("/", campaignController.getAllCampaigns);
router.get("/:id", campaignController.getCampaignById);

// Recommendation APIs
router.post(
  "/:id/recommendations",
  authorize("marketing"),
  recommendationController.generateRecommendations
);
router.get("/:id/recommendations", recommendationController.getRecommendations);

router.put(
  "/:id/recommendations",
  authorize("marketing"),
  recommendationController.updateRecommendations
);

router.post(
  "/:id/approve-plan",
  authorize("marketing"),
  campaignController.approvePlan
);

// Asset APIs
router.post(
  "/:id/generate-assets",
  authorize("marketing"),
  assetController.generateAssets
);
router.get("/:id/assets", assetController.getAssets);

router.post(
  "/assets/:id/approve",
  authorize("marketing"),
  assetController.approveAsset
);

router.put(
  "/assets/:id",
  authorize("marketing"),
  assetController.updateAsset
);

router.post(
  "/assets/:id/regenerate",
  authorize("marketing"),
  assetController.regenerateAsset
);

// Launch API
router.post(
  "/:id/launch",
  authorize("marketing"),
  campaignController.launchCampaign
);

// Audit API (read access for both roles)
router.get("/:id/audit-logs", auditController.getCampaignLogs);

export default router;
