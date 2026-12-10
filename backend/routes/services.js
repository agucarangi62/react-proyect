import { Router } from "express";
import { ServiceController } from "../controllers/services.js";
import { validateService } from "../middlewares/validateService.js";
import { validateServiceZod } from "../middlewares/validateServiceZod.js";
import { validatePartialService } from "../middlewares/validatePartialService.js";

export const servicesRouter = Router();

servicesRouter.get("/", ServiceController.getAllServices);

// Obtener un recurso
servicesRouter.get("/:id", ServiceController.getOneService);

// Crear un recurso
servicesRouter.post("/", validateServiceZod, ServiceController.createService);

// Reemplazar un recurso completo
servicesRouter.put("/:id", validateService, ServiceController.replaceService);

// Actualizar un recurso parcialmente
servicesRouter.patch("/:id", validatePartialService, ServiceController.updateService);

// Eliminar un recurso
servicesRouter.delete("/:id", ServiceController.deleteService);