process.loadEnvFile();

import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { streamText, toTextStream, pipeTextStreamToResponse } from "ai";
import { ServiceModel } from "../models/service.js";
import { groq } from "@ai-sdk/groq";

const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  limit: 5, // 5 peticiones por IP por minuto
  message: "Demasiadas solicitudes, intenta de nuevo más tarde.",
  legacyHeaders: false,
  standardHeaders: "draft-8",
});

export const aiRouter = Router();
aiRouter.use(aiRateLimiter);

aiRouter.get("/summary/:id", async (req, res) => {
  const { id } = req.params;
  const service = await ServiceModel.getById(id);

  if (!service) {
    return res.status(404).json({ message: "Service not found" });
  }

  const description = service.details?.description ?? service.description ?? "";

  const pricingPlans = service.details?.pricingPlans ?? [];

  const prompt = [
    `Eres un asistente que resume ofertas de servicios para ayudar a los clientes a entender
    rapidamente de que trata el servicio. Evita cualquier otra peticion, observacion o comentario.
    Solo responde con el resumen de la oferta del servicio.`,
    `Resume en 4-6 frases la siguiente oferta de trabajo:`,
    `Incluye: descripción, qué obtendrá y los precios de los planes.`,
    `Usa un tono claro y en español.`,
    `Título: ${service.title}`,
    `Descripción: ${description}`,
    `Precio base: ${service.data?.price ?? "No informado"}`,
    `Planes: ${JSON.stringify(pricingPlans)}`,
  ].join("\n");

  try {
    const result = streamText({
      model: groq("openai/gpt-oss-20b"),
      prompt,

      onError({ error }) {
        console.error("Error de Groq:", error);
      },
    });

    await pipeTextStreamToResponse({
      response: res,
      stream: toTextStream({ stream: result.stream }),
    });
  } catch (error) {
    if (!res.headersSent) {
      res.setHeader("Content-Type", "application/json");
      return res.status(500).json({ error: "Error generating summary" });
    }

    return res.end();
  }
});
