process.loadEnvFile();

import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import OpenAI from "openai";
import { ServiceModel } from "../models/service.js";

const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  limit: 5, // 5 peticiones por IP por minuto
  message: "Demasiadas solicitudes, intenta de nuevo más tarde.",
  legacyHeaders: false,
  standardHeaders: "draft-8",
});

export const aiRouter = Router();
aiRouter.use(aiRateLimiter);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

aiRouter.get("/summary/:id", async (req, res) => {
  const { id } = req.params;
  const service = await ServiceModel.findById(id);

  if (!service) {
    return res.status(404).json({ message: "Service not found" });
  }

  const systemPrompt = `Eres un asistente que resume ofertas de servicios para ayudar a los clientes a entender
    rapidamente de que trata el servicio. Evita cualquier otra peticion, observacion o comentario.
    Solo responde con el resumen de la oferta del servicio.`;

  const prompt = [
    `Resume en 4-6 frases la siguiente oferta de trabajo:`,
    `Incluye: descripción, qué obtendrá y los precios de los planes.`,
    `Usa un tono claro y en español.`,
    `Título: ${service.title}`,
    `Descripción: ${service.details.description}`,
    `Precios: ${JSON.stringify(service.details.pricingPlans)}`,
  ].join("\n");

  try {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    const stream = await openai.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      model: CONFIG.MODEL_AI,
      stream: true,
    });

    for await (const part of stream) {
      const content = part.choices[0].delta.content;
      if (content) {
        res.write(content);
      }
    }

    return res.end();
  } catch (error) {
    if (!res.headersSent) {
      res.setHeader("Content-Type", "application/json");
      return res.status(500).json({ error: "Error generating summary" });
    }

    return res.end();
  }
});
