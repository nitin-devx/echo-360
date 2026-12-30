
import type { Request, Response, NextFunction } from "express";
import { auditService } from "../services/audit.service.js";

export const auditController = {
  async getCampaignLogs(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const campaignId = String(req.params.id);

      const logs = await auditService.getCampaignLogs(campaignId);

      return res.status(200).json({
        success: true,
        message: "Campaign audit logs fetched successfully",
        data: logs,
      });
    } catch (error) {
      next(error);
    }
  },
};
