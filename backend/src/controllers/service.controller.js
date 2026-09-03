import * as serviceService from "../services/service.service.js";


export const createService = async (
  req,
  res
) => {

  try {

    const userId = req.user.id;


    const service =
      await serviceService.createService(
        userId,
        req.body
      );


    return res.status(201).json({

      success: true,

      message:
        "Service created successfully",

      data: service,

    });


  } catch (error) {

    console.error(
      "CREATE SERVICE ERROR:",
      error
    );


    return res.status(
      error.statusCode || 500
    )
    .json({

      success: false,

      message:
        error.message ||
        "Internal server error",

      code:
        error.code || "SERVER_ERROR",

    });

  }

};