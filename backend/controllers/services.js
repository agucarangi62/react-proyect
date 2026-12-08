import servicesData from "../data/data.json" with { type: "json" };
import { ServiceModel } from "../models/service.js";
import { randomUUID } from "node:crypto";
import { DEFAULTS } from "../config.js";

let services = [...servicesData];

export class ServiceController {
  static async getAllServices(req, res) {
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
      (hasMinPrice &&
        (!Number.isFinite(minPriceNumber) || minPriceNumber < 0)) ||
      (hasMaxPrice &&
        (!Number.isFinite(maxPriceNumber) || maxPriceNumber < 0)) ||
      (hasRating &&
        (!Number.isFinite(ratingNumber) ||
          ratingNumber < 0 ||
          ratingNumber > 5)) ||
      !Number.isInteger(limitNumber) ||
      limitNumber <= 0 ||
      !Number.isInteger(offsetNumber) ||
      offsetNumber < 0
    ) {
      return res.status(400).json({
        error: "Invalid query parameters",
      });
    }

    // Validar rango de precios
    if (hasMinPrice && hasMaxPrice && minPriceNumber > maxPriceNumber) {
      return res.status(400).json({
        error: "Minimum price cannot exceed maximum price",
      });
    }

    // Validar ordenamiento
    const validSortOptions = [
      "price-asc",
      "price-desc",
      "recent",
      "best-rated",
      "popular",
    ];

    if (sortBy && !validSortOptions.includes(sortBy)) {
      return res.status(400).json({
        error: "Invalid sortBy parameter",
      });
    }

    // Consultar el modelo
    const result = await ServiceModel.getAll({
      text,
      category,
      minPrice: hasMinPrice ? minPriceNumber : undefined,
      maxPrice: hasMaxPrice ? maxPriceNumber : undefined,
      rating: hasRating ? ratingNumber : undefined,
      sortBy,
      limit: limitNumber,
      offset: offsetNumber,
    });

    return res.json(result);
  }

  static async getOneService(req, res) {
    const id = req.params.id;

    const service = await ServiceModel.getById(id);

    if (!service) {
      return res.status(404).json({
        error: "Resource not found",
      });
    }

    return res.json({ service });
  }

  static async createService(req, res) {
    const newService = await ServiceModel.create(req.body);

    return res.status(201).json(newService);
  }

  static async replaceService(req, res) {
    const id = req.params.id;

    const replacedService = await ServiceModel.replaceById(id, req.body);

    if (!replacedService) {
      return res.status(404).json({
        error: "Resource not found",
      });
    }

    return res.json(replacedService);
  }

  static async updateService(req, res) {
    const id = req.params.id;

    const updatedService = await ServiceModel.updateById(id, req.body);

    if (!updatedService) {
      return res.status(404).json({
        error: "Resource not found",
      });
    }

    return res.json(updatedService);
  }

  static async deleteService(req, res) {
    const id = req.params.id;

    const deletedService = await ServiceModel.deleteById(id);

    if (!deletedService) {
      return res.status(404).json({
        error: "Resource not found",
      });
    }

    return res.status(200).json({
      message: "Resource deleted",
    });
  }
}
