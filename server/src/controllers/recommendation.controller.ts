
import type { Request, Response, NextFunction } from "express";

import { campaignService } from "../services/campaign.service.js";
import { recommendationService } from "../services/recommendation.service.js";

export const recommendationController = {
    async generateRecommendations(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const { id } = req.params;

            if (typeof id !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid campaign ID",
                });
            }

            const campaign = await campaignService.getCampaignById(id);

            if (!campaign) {
                return res.status(404).json({
                    success: false,
                    message: "Campaign not found",
                });
            }

            const recommendations =
              await recommendationService.generateRecommendations(campaign);

            return res.status(200).json({
                success: true,
                campaignId: campaign.id,
                data: recommendations,
            });
        } catch (error) {
            next(error);
        }
    },
    async getRecommendations(req: Request, res: Response, next: NextFunction) {
        try {
            const id = String(req.params.id);

            const recommendations =
                await recommendationService.getRecommendations(id);

            return res.status(200).json({
                success: true,
                data: recommendations,
            });
        } catch (error) {
            next(error);
        }
    },
    async updateRecommendations(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const campaignId = String(req.params.id);

            const recommendations = req.body.recommendations;

            if (!Array.isArray(recommendations) || recommendations.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Recommendations must be a non-empty array",
                });
            }

            const updatedRecommendations =
                await recommendationService.updateRecommendations(
                    campaignId,
                    recommendations, req.user!.userId
                );

            return res.status(200).json({
                success: true,
                message: "Recommendations updated successfully",
                data: updatedRecommendations,
            });
        } catch (error) {
            next(error);
        }
    },
};
