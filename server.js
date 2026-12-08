const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/api/booking", async (req, res) => {
  const { name, phone, service, message = "" } = req.body || {};

  if (!name || !phone || !service) {
    return res.status(400).json({ error: "Заполните имя, телефон и услугу." });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID");
    return res.status(500).json({ error: "Сервер ещё не настроен." });
  }

  const safe = (value) => String(value).trim().slice(0, 1000);
  const text = [
    "🧽 НОВАЯ ЗАЯВКА С САЙТА FORME",
    "",
    `Имя: ${safe(name)}`,
    `Телефон: ${safe(phone)}`,
    `Услуга: ${safe(service)}`,
    `Комментарий: ${safe(message) || "—"}`
  ].join("\n");

  try {
    const tgResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text })
    });
    const data = await tgResponse.json();
    if (!tgResponse.ok || !data.ok) {
      console.error("Telegram API error:", data);
      return res.status(502).json({ error: "Telegram не принял сообщение." });
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error("Telegram request failed:", error);
    return res.status(502).json({ error: "Не удалось связаться с Telegram." });
  }
});

app.listen(PORT, () => console.log(`FORME server listening on ${PORT}`));
