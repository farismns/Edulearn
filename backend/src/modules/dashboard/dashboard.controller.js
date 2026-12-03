import { getDashboard } from "./dashboard.service.js";

export const getDashboardSummary = async (req, res, next) => {
  try {
    if (Object.keys(req.query).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Dashboard query parameters are not supported.",
      });
    }

    const dashboard = await getDashboard();
    return res.status(200).json({ success: true, data: dashboard });
  } catch (error) {
    next(error);
  }
};
