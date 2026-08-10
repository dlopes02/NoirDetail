const https = require("https");

const rateLimitStore = new Map();
const windowMs = 10 * 60 * 1000;
const maxAttempts = 5;
const minFormTimeMs = 2500;
const formLoadTimes = new Map();
const whatsappNumber = String(process.env.WHATSAPP_NUMBER || "351925070415").trim();
const contactEmail = String(process.env.CONTACT_EMAIL || "dario@noirdetail.pt").trim();
const turnstileSiteKey = String(process.env.TURNSTILE_SITE_KEY || "").trim();
const turnstileSecretKey = String(process.env.TURNSTILE_SECRET_KEY || "").trim();
const captchaEnabled = Boolean(turnstileSiteKey && turnstileSecretKey);

function cleanText(value, maxLength) {
  return String(value || "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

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
  return Date.now() - loadedAt >= minFormTimeMs;
}

function getBodyValue(body, key) {
  if (!body) return "";

  if (typeof body === "string") {
    const params = new URLSearchParams(body);
    return params.get(key) || "";
  }

  if (typeof body === "object") {
    const value = body[key];
    return typeof value === "string" ? value : "";
  }

  return "";
}

function canProcessRequest(request) {
  const key = getFormKey(request);
  const now = Date.now();
  const attempts = rateLimitStore.get(key) || [];
  const recent = attempts.filter((timestamp) => now - timestamp < windowMs);

  if (recent.length >= maxAttempts) {
    return false;
  }

  recent.push(now);
  rateLimitStore.set(key, recent);
  return true;
}

function buildMessage({ name, contact, message, action }) {
  return [
    `Nova marcação Noir Detail (${action}).`,
    "",
    `Nome: ${name}`,
    `Contacto: ${contact}`,
    `Mensagem: ${message}`,
  ].join("\n");
}

async function verifyTurnstile(token, ip) {
  if (!turnstileSecretKey || !token) return false;

  const postData = new URLSearchParams({
    secret: turnstileSecretKey,
    response: token,
    remoteip: ip,
  }).toString();

  return new Promise((resolve) => {
    const request = https.request(
      {
        hostname: "challenges.cloudflare.com",
        path: "/turnstile/v0/siteverify",
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          "content-length": Buffer.byteLength(postData),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          if (res.statusCode !== 200) return resolve(false);

          try {
            const result = JSON.parse(data);
            resolve(Boolean(result.success));
          } catch {
            resolve(false);
          }
        });
      }
    );

    request.on("error", () => resolve(false));
    request.write(postData);
    request.end();
  });
}

module.exports = async (request, response) => {
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "POST") {
    response.status(405).json({ error: "Método não permitido." });
    return;
  }

  rememberFormLoad(request);

  if (!canProcessRequest(request)) {
    response.status(429).json({ error: "Demasiadas tentativas. Tenta novamente dentro de alguns minutos." });
    return;
  }

  try {
    const body = request.body || {};
    const name = cleanText(getBodyValue(body, "name"), 80);
    const contact = cleanText(getBodyValue(body, "contact"), 120);
    const message = cleanText(getBodyValue(body, "message"), 800);
    const action = cleanText(getBodyValue(body, "action"), 20);
    const website = cleanText(getBodyValue(body, "website"), 120);
    const turnstileToken = cleanText(getBodyValue(body, "turnstileToken"), 3000);

    if (website) {
      response.status(400).json({ error: "Não foi possível enviar a marcação." });
      return;
    }

    if (!name || !contact || !message || !["email", "whatsapp"].includes(action)) {
      response.status(400).json({ error: "Preenche todos os campos obrigatórios." });
      return;
    }

    if (!hasHumanTiming(request)) {
      response.status(400).json({ error: "Aguarda um momento antes de enviar a marcação." });
      return;
    }

    if (captchaEnabled) {
      const captchaOk = await verifyTurnstile(turnstileToken, getClientIp(request));

      if (!captchaOk) {
        response.status(403).json({ error: "Confirma que não és um bot antes de enviar." });
        return;
      }
    }

    const text = buildMessage({ name, contact, message, action });

    if (action === "whatsapp") {
      response.status(200).json({
        ok: true,
        redirectUrl: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,
      });
      return;
    }

    const mailToUrl = `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent("Marcação Noir Detail")}&body=${encodeURIComponent(text)}`;
    response.status(200).json({ ok: true, redirectUrl: mailToUrl });
  } catch {
    response.status(500).json({ error: "Não foi possível enviar a marcação." });
  }
};
