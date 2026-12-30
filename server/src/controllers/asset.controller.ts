
import type { Request, Response, NextFunction } from "express";
import { assetService } from "../services/asset.service.js";

export const assetController = {
  async generateAssets(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const campaignId = String(req.params.id);

      const assets = await assetService.generateAssets(campaignId);

      return res.status(201).json({
        success: true,
        message: "Campaign assets generated successfully",
        data: assets,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAssets(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const campaignId = String(req.params.id);

      const assets = await assetService.getAssets(campaignId);

      return res.status(200).json({
        success: true,
        message: "Campaign assets fetched successfully",
        data: assets,
      });
    } catch (error) {
      next(error);
    }
  },

  async approveAsset(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const assetId = String(req.params.id);

      const asset = await assetService.approveAsset(
        assetId,
        req.user!.userId
      );

      return res.status(200).json({
        success: true,
        message: "Asset approved successfully",
        data: asset,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateAsset(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const assetId = String(req.params.id);
      const { content } = req.body;

      if (
        !content ||
        typeof content !== "object" ||
        Array.isArray(content)
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid asset content is required",
        });
      }

      const updatedAsset = await assetService.updateAsset(
        assetId,
        content,
        req.user!.userId
      );

      return res.status(200).json({
        success: true,
        message: "Asset updated successfully. Reapproval required.",
        data: updatedAsset,
      });
    } catch (error) {
      next(error);
    }
  },

  async regenerateAsset(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const assetId = String(req.params.id);

      const regeneratedAsset =
        await assetService.regenerateAsset(
          assetId,
          req.user!.userId
        );

      return res.status(200).json({
        success: true,
        message: "Asset regenerated successfully",
        data: regeneratedAsset,
      });
    } catch (error) {
      next(error);
    }
  },
};
