import express from "express";
import { corsMiddleware } from "./middlewares/cors.js";
import { servicesRouter } from "./routes/services.js";
import { DEFAULTS } from "./config.js";

process.loadEnvFile();

const PORT = process.env.PORT || DEFAULTS.PORT;
const app = express();

app.use(corsMiddleware());
app.use(express.json());

app.use('/services', servicesRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
