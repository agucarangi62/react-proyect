import { Router } from "express";
import { ServiceController } from "../controllers/services.js";

export const servicesRouter = Router();

servicesRouter.get("/", ServiceController.getAllServices);

// Obtener un recurso
servicesRouter.get("/:id", ServiceController.getOneService);

// Crear un recurso
servicesRouter.post("/", ServiceController.createService);

// Reemplazar un recurso completo
servicesRouter.put("/:id", ServiceController.replaceService);

// Actualizar un recurso parcialmente
servicesRouter.patch("/:id", ServiceController.updateService);

// Eliminar un recurso
servicesRouter.delete("/:id", ServiceController.deleteService);