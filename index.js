import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors({
  origin: [
    "https://experiment2of2.netlify.app",
    "http://localhost:5173"
  ]
}));

app.use(express.json());

const PORT = process.env.PORT || 4000;

const {
  EMAIL_HOST,
  EMAIL_PORT,
  EMAIL_SECURE,
  EMAIL_USER,
  EMAIL_PASS,
  EMAIL_FROM,
  EMAIL_TO
} = process.env;

if (!EMAIL_HOST || !EMAIL_PORT || !EMAIL_USER || !EMAIL_PASS || !EMAIL_FROM) {
  console.warn("Missing email configuration in environment.");
}

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST || "smtp.gmail.com",
  port: Number(EMAIL_PORT) || 465,
  secure: EMAIL_SECURE === "true",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
});

app.post("/api/notify", async (req, res) => {
  try {
    const { response, details } = req.body;
    if (!response) {
      return res.status(400).json({ error: "Missing response field" });
    }

    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to: EMAIL_TO,
      subject: `Valentine response: ${response}`,
      text: `You received: ${response}\n\nDetails: ${details || "-"}`,
      html: `<p><strong>${response}</strong></p><p>${details || "-"}</p>`
    });

    res.json({ ok: true, messageId: info.messageId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Email failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
