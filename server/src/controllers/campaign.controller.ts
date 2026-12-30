
import type { Request, Response, NextFunction } from "express";
import { campaignService } from "../services/campaign.service.js";
import { createCampaignSchema } from "../validators/campaign.validator.js";

export const campaignController = {
  async createCampaign(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const validatedData = createCampaignSchema.parse(req.body);
      const campaign = await campaignService.createCampaign(validatedData);

      return res.status(201).json({
        success: true,
        data: campaign,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAllCampaigns(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const campaigns = await campaignService.getAllCampaigns();

      return res.status(200).json({
        success: true,
        data: campaigns,
      });
    } catch (error) {
      next(error);
    }
  },

  async getCampaignById(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const campaignId = String(req.params.id);
      const campaign = await campaignService.getCampaignById(campaignId);

      if (!campaign) {
        return res.status(404).json({
          success: false,
          message: "Campaign not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: campaign,
      });
    } catch (error) {
      next(error);
    }
  },

  async approvePlan(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const campaignId = String(req.params.id);

      const campaign = await campaignService.approvePlan(
        campaignId,
        req.user!.userId
      );

      return res.status(200).json({
        success: true,
        message: "Campaign plan approved successfully",
        data: campaign,
      });
    } catch (error) {
      next(error);
    }
  },

  async launchCampaign(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const campaign = await campaignService.launchCampaign(
        String(req.params.id),
        req.user!.userId
      );

      return res.status(200).json({
        success: true,
        message: campaign.message,
        data: campaign,
      });
    } catch (error) {
      next(error);
    }
  },
};
