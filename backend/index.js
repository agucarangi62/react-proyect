import express from "express";
import cors from "cors";
import servicesData from "./data.json" with { type: "json" };
import { DEFAULTS } from "./config.js";

let services = [...servicesData];

process.loadEnvFile();

const PORT = process.env.PORT || DEFAULTS.PORT;
const app = express();

const ACCEPTED_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:5173"
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || ACCEPTED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  }),
);

app.use(express.json());
app.use((req, res, next) => {
  const timeString = new Date().toLocaleDateString();
  console.log(`${timeString} - ${req.method} ${req.url}`);
  next();
});

// .get - get data from server
app.get("/", (req, res) => {
  return res.send("Hello");
});

app.get("/health", (req, res) => {
  return res.json({
    status: "ok",
    uptime: process.uptime(),
  });
});


app.get("/services", (req, res) => {
  const {
    text,
    category,
    minPrice,
    maxPrice,
    rating,
    sortBy,
    limit = DEFAULTS.LIMIT_PAGINATION,
    offset = DEFAULTS.LIMIT_OFFSET,
  } = req.query;

  let filteredServices = [...services];

  // Validar parámetros numéricos
  const hasMinPrice = minPrice !== undefined && minPrice !== "";
  const hasMaxPrice = maxPrice !== undefined && maxPrice !== "";
  const hasRating = rating !== undefined && rating !== "";

  const minPriceNumber = Number(minPrice);
  const maxPriceNumber = Number(maxPrice);
  const ratingNumber = Number(rating);

  const limitNumber = Number(limit);
  const offsetNumber = Number(offset);

  if (
    (hasMinPrice && (!Number.isFinite(minPriceNumber) || minPriceNumber < 0)) ||
    (hasMaxPrice && (!Number.isFinite(maxPriceNumber) || maxPriceNumber < 0)) ||
    (hasRating && (!Number.isFinite(ratingNumber) || ratingNumber < 0 || ratingNumber > 5)) ||
    !Number.isInteger(limitNumber) ||
    limitNumber <= 0 ||
    !Number.isInteger(offsetNumber) ||
    offsetNumber < 0
  ) {
    return res.status(400).json({
      error: "Invalid query parameters",
    });
  }

  if (hasMinPrice && hasMaxPrice && minPriceNumber > maxPriceNumber) {
    return res.status(400).json({
      error: "Minimum price cannot exceed maximum price",
    });
  }

  // Búsqueda por texto
  if (text) {
    const searchTerm = text.trim().toLowerCase();

    filteredServices = filteredServices.filter((service) => {
      return [
        service.title,
        service.freelancer,
        service.description,
        service.ubicacion,
      ].some((value) =>
        value?.toLowerCase().includes(searchTerm)
      );
    });
  }

  // Filtrar por categoría
  if (category) {
    filteredServices = filteredServices.filter(
      (service) => service.data.category === category
    );
  }

  // Filtrar por precio mínimo
  if (hasMinPrice) {
    filteredServices = filteredServices.filter(
      (service) => service.data.price >= minPriceNumber
    );
  }

  // Filtrar por precio máximo
  if (hasMaxPrice) {
    filteredServices = filteredServices.filter(
      (service) => service.data.price <= maxPriceNumber
    );
  }

  // Filtrar por valoración
  if (hasRating) {
    filteredServices = filteredServices.filter(
      (service) => service.data.rating >= ratingNumber
    );
  }

  // Ordenamiento
  switch (sortBy) {
    case "price-asc":
      filteredServices.sort(
        (a, b) => a.data.price - b.data.price
      );
      break;

    case "price-desc":
      filteredServices.sort(
        (a, b) => b.data.price - a.data.price
      );
      break;

    case "recent":
      filteredServices.sort(
        (a, b) =>
          new Date(b.data.publishedAt) -
          new Date(a.data.publishedAt)
      );
      break;

    case "best-rated":
      filteredServices.sort(
        (a, b) =>
          b.data.rating - a.data.rating ||
          b.data.ratingCount - a.data.ratingCount
      );
      break;

    case "popular":
      filteredServices.sort(
        (a, b) =>
          (b.data.completedOrders || 0) -
            (a.data.completedOrders || 0) ||
          (b.data.ratingCount || 0) -
            (a.data.ratingCount || 0) ||
          (b.data.rating || 0) - (a.data.rating || 0)
      );
      break;

    case undefined:
    case "":
      break;

    default:
      return res.status(400).json({
        error: "Invalid sortBy parameter",
      });
  }

  // Total de resultados antes de paginar
  const total = filteredServices.length;

  // Paginación
  const paginatedServices = filteredServices.slice(
    offsetNumber,
    offsetNumber + limitNumber
  );

  return res.json({
    data: paginatedServices,
    total,
    limit: limitNumber,
    offset: offsetNumber,
  });
});



// Obtener un recurso
app.get("/services/:id", (req, res) => {
  const id = req.params.id;
  const service = services.find((service) => service.id === id);

  if (!service) {
    return res.status(404).json({
      error: "Resource not found",
    });
  }

  return res.json({ service });
});

// Crear un recurso
app.post("/services", (req, res) => {
  const { title, freelancer, ubicacion, description, image, avatar, data } =
    req.body;

  const newService = {
    id: crypto.randomUUID(),
    title,
    freelancer,
    ubicacion,
    description,
    image,
    avatar,
    data,
  };

  services.push(newService);

  return res.status(201).json(newService);
});

// Reemplazar un recurso completo
app.put("/services/:id", (req, res) => {
  const id = req.params.id;
  const { title, freelancer, ubicacion, description, image, avatar, data } =
    req.body;

  const service = services.find((service) => service.id === id);

  if (!service) {
    return res.status(404).json({
      error: "Resource not found",
    });
  }

  service.title = title;
  service.freelancer = freelancer;
  service.ubicacion = ubicacion;
  service.description = description;
  service.image = image;
  service.avatar = avatar;
  service.data = data;

  return res.json(service);
});

// Actualizar un recurso parcialmente
app.patch("/services/:id", (req, res) => {
  const id = req.params.id;
  const { title, freelancer, ubicacion, description, image, avatar, data } =
    req.body;

  const service = services.find((service) => service.id === id);

  if (!service) {
    return res.status(404).json({
      error: "Resource not found",
    });
  }

  if (title !== undefined) service.title = title;
  if (freelancer !== undefined) service.freelancer = freelancer;
  if (ubicacion !== undefined) service.ubicacion = ubicacion;
  if (description !== undefined) service.description = description;
  if (image !== undefined) service.image = image;
  if (avatar !== undefined) service.avatar = avatar;
  if (data !== undefined) service.data = data;

  return res.json(service);
});

// Eliminar un recurso
app.delete("/services/:id", (req, res) => {});

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
