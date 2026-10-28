import * as servicePublishService from "../services/servicePublish.service.js";


export const publishService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service =
      await servicePublishService.publishService(
        serviceId,
        req.user.id
      );

    return res.status(200).json({
      success: true,
      message: "Service submitted for approval successfully",
      data: service,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};