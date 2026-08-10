const formLoadTimes = new Map();

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }

  return request.socket?.remoteAddress || "unknown";
}

function getFormKey(request) {
  return `${getClientIp(request)}:${request.headers["user-agent"] || "unknown"}`;
}

function rememberFormLoad(request) {
  formLoadTimes.set(getFormKey(request), Date.now());
}

function hasHumanTiming(request) {
  const key = getFormKey(request);
  const loadedAt = formLoadTimes.get(key);

  if (!loadedAt) return false;

  formLoadTimes.delete(key);
  return Date.now() - loadedAt >= 2500;
}

module.exports = async (request, response) => {
  rememberFormLoad(request);

  response.setHeader("Cache-Control", "no-store");

  const captchaEnabled = Boolean(process.env.TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY);

  response.status(200).json({
    turnstileSiteKey: captchaEnabled ? process.env.TURNSTILE_SITE_KEY : "",
    captchaRequired: captchaEnabled,
  });
};
