const CASHFREE_ENV =
  process.env.CASHFREE_ENV || "SANDBOX";

const isProduction =
  CASHFREE_ENV === "PRODUCTION";

export const cashfreeConfig = {
  environment: CASHFREE_ENV,

  clientId: process.env.CASHFREE_APPID,

  clientSecret:
    process.env.CASHFREE_SECRET_KEY,

  apiVersion:
    process.env.CASHFREE_API_VERSION ||
    "2025-01-01",

  baseUrl: isProduction
    ? "https://api.cashfree.com"
    : "https://sandbox.cashfree.com",

  returnUrl:
    process.env.CASHFREE_RETURN_URL,

  notifyUrl:
    process.env.CASHFREE_NOTIFY_URL,
};