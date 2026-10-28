import * as orderService from "../services/order.service.js";


export const createOrder = async (
  req,
  res
) => {
  try {
    const order =
      await orderService.createOrder(
        req.user.id,
        req.params.serviceId,
        req.body
      );

    return res.status(201).json({
      success: true,
      message:
        "Booking created successfully",
      data: {
        order,
      },
    });
  } catch (error) {
    console.error(
      "Create order error:",
      error
    );

    return res.status(400).json({
      success: false,
      message:
        error.message ||
        "Failed to create booking",
    });
  }
};


export const getOrder = async (
  req,
  res
) => {
  try {
    const order =
      await orderService.getClientOrder(
        req.user.id,
        req.params.orderId
      );

    return res.status(200).json({
      success: true,
      data: {
        order,
      },
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message:
        error.message ||
        "Order not found",
    });
  }
};