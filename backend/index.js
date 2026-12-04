import express from "express";
import services from "./data.json" with { type: "json" };
import { DEFAULTS } from "./config.js";

process.loadEnvFile();

const PORT = process.env.PORT || DEFAULTS.PORT;
const app = express();

app.use((req, res, next) => {
  const timeString = new Date().toLocaleDateString();
  console.log(`${timeString} - ${req.method} ${req.url}`);
  next();
});

// .get - get data from server
app.get("/", (req, res) => {
  return res.send("Hello World!");
});

app.get("/health", (req, res) => {
  return res.json({
    status: "ok",
    uptime: process.uptime(),
  });
});

app.get("/services", async (req, res) => {
  // const { default: services} = await import("./data.json", { with: { type: "json" } });

  const { text, limit = DEFAULTS.LIMIT_PAGINATION, offset = DEFAULTS.LIMIT_OFFSET } = req.query;
  let filteredServices = services;

  if (text) {
    const searchTerm = text.toLowerCase();
    filteredServices = filteredServices.filter(
      (service) =>
        service.title.toLowerCase().includes(searchTerm) ||
        service.description.toLowerCase().includes(searchTerm),
    );
  }

  const limitNumber = Number(limit);
  const offsetNumber = Number(offset);

  filteredServices = filteredServices.slice(offsetNumber, limitNumber + offsetNumber);

  return res.json(filteredServices);
});

app.get("/get-service/:id", (req, res) => {
  const id = req.params.id;
  const idNumber = Number(id);

  return res.json({
    service: {
      id: idNumber,
      name: `Service ${id}`,
      description: `This is service ${id}`,
    },
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
