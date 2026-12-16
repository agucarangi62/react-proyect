import express from "express";
import { corsMiddleware } from "./middlewares/cors.js";
import { servicesRouter } from "./routes/services.js";
import { DEFAULTS } from "./config.js";
import { aiRouter } from "./routes/ai.js";

const isVercel = process.env.VERCEL === "1";

// Cargar .env únicamente en desarrollo local.
if (!isVercel) {
  process.loadEnvFile();
}

const PORT = process.env.PORT || DEFAULTS.PORT;
const app = express();

app.set('trust proxy', 1); // Para que express rate limit lea la ip real del cliente, asi funciona correctamente el rate limit

app.use(corsMiddleware());
app.use(express.json());

app.get("/", (_req, res) => {
  return res.json({ message: "ServiceMarket API is running!" });
});

app.use("/services", servicesRouter);
app.use('/ai', aiRouter);

// Iniciar el servidor únicamente en local.
if (!isVercel && process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
  });
}

export default app;
