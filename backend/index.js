import express from "express";
import services from "./data.json" with { type: "json" };
import { DEFAULTS } from "./config.js";

process.loadEnvFile();

const PORT = process.env.PORT || DEFAULTS.PORT;
const app = express();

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



app.get("/services", /*async*/ (req, res) => {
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

// Obtener un recurso
app.get("/services/:id", (req, res) => {
  const id = req.params.id;
  const service = services.find((service) => service.id === id);


  if (!service) {
    return res.status(404).json({
      error: "Resource not found",
    })
  }

  return res.json({service});
});


// Crear un recurso
app.post('/services', (req, res) => {
  const { title, freelancer, ubicacion, description, image, avatar, data } = req.body;

  const newService  = {
    id: crypto.randomUUID(),
    title,
    freelancer,
    ubicacion,
    description,
    image,
    avatar,
    data
  }

  services.push(newService);

  return res.status(201).json(newService);
})

// Reemplazar un recurso completo
app.put('/services/:id', (req, res) => {
  const id = req.params.id;
  const { title, freelancer, ubicacion, description, image, avatar, data } = req.body;

  const service = services.find((service) => service.id === id);

  if (!service) {
    return res.status(404).json({
      error: "Resource not found",
    })
  }

  service.title = title;
  service.freelancer = freelancer;
  service.ubicacion = ubicacion;
  service.description = description;
  service.image = image;
  service.avatar = avatar;
  service.data = data;

  return res.json(service);
})

// Actualizar un recurso parcialmente
app.patch('/services/:id', (req, res) => {
  const id = req.params.id;
  const { title, freelancer, ubicacion, description, image, avatar, data } = req.body;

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
app.delete('/services/:id', (req, res) => {

})

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
