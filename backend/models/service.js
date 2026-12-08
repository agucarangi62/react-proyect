import servicesData from "../data/data.json" with { type: "json" };
import { randomUUID } from "node:crypto";

let services = structuredClone(servicesData);

export class ServiceModel {
  static async getAll({
    text,
    category,
    minPrice,
    maxPrice,
    rating,
    sortBy,
    limit,
    offset,
  }) {
    let filteredServices = [...services];

    // Búsqueda por texto
    if (text) {
      const searchTerm = text.trim().toLowerCase();

      filteredServices = filteredServices.filter((service) => {
        return [
          service.title,
          service.freelancer,
          service.description,
          service.ubicacion,
        ].some((value) => value?.toLowerCase().includes(searchTerm));
      });
    }

    // Filtrar por categoría
    if (category) {
      filteredServices = filteredServices.filter(
        (service) => service.data.category === category,
      );
    }

    // Filtrar por precio mínimo
    if (minPrice !== undefined) {
      filteredServices = filteredServices.filter(
        (service) => service.data.price >= minPrice,
      );
    }

    // Filtrar por precio máximo
    if (maxPrice !== undefined) {
      filteredServices = filteredServices.filter(
        (service) => service.data.price <= maxPrice,
      );
    }

    // Filtrar por valoración
    if (rating !== undefined) {
      filteredServices = filteredServices.filter(
        (service) => service.data.rating >= rating,
      );
    }

    // Ordenamiento
    switch (sortBy) {
      case "price-asc":
        filteredServices.sort((a, b) => a.data.price - b.data.price);
        break;

      case "price-desc":
        filteredServices.sort((a, b) => b.data.price - a.data.price);
        break;

      case "recent":
        filteredServices.sort(
          (a, b) => new Date(b.data.publishedAt) - new Date(a.data.publishedAt),
        );
        break;

      case "best-rated":
        filteredServices.sort(
          (a, b) =>
            b.data.rating - a.data.rating ||
            b.data.ratingCount - a.data.ratingCount,
        );
        break;

      case "popular":
        filteredServices.sort(
          (a, b) =>
            (b.data.completedOrders || 0) - (a.data.completedOrders || 0) ||
            (b.data.ratingCount || 0) - (a.data.ratingCount || 0) ||
            (b.data.rating || 0) - (a.data.rating || 0),
        );
        break;
    }

    // Total de resultados antes de paginar
    const total = filteredServices.length;

    // Paginación
    const paginatedServices = filteredServices.slice(offset, offset + limit);

    return {
      data: paginatedServices,
      total,
      limit,
      offset,
    };
  }

  static async getById(id) {
    return services.find((service) => service.id === id) ?? null;
  }

  static async create(serviceData) {
    const { title, freelancer, ubicacion, description, image, avatar, data } =
      serviceData;

    const newService = {
      id: randomUUID(),
      title,
      freelancer,
      ubicacion,
      description,
      image,
      avatar,
      data,
    };

    services.push(newService);

    return newService;
  }

  static async replaceById(id, serviceData) {
    const index = services.findIndex((service) => service.id === id);

    if (index === -1) return null;

    const { title, freelancer, ubicacion, description, image, avatar, data } =
      serviceData;

    const replacedService = {
      id,
      title,
      freelancer,
      ubicacion,
      description,
      image,
      avatar,
      data,
    };

    services[index] = replacedService;

    return replacedService;
  }

  static async updateById(id, serviceData) {
    const service = services.find((service) => service.id === id);

    if (!service) return null;

    const { title, freelancer, ubicacion, description, image, avatar, data } =
      serviceData;

    if (title !== undefined) service.title = title;
    if (freelancer !== undefined) service.freelancer = freelancer;
    if (ubicacion !== undefined) service.ubicacion = ubicacion;
    if (description !== undefined) service.description = description;
    if (image !== undefined) service.image = image;
    if (avatar !== undefined) service.avatar = avatar;
    if (data !== undefined) service.data = data;

    return service;
  }

  static async deleteById(id) {
    const service = services.find((service) => service.id === id);

    if (!service) return null;

    services = services.filter((service) => service.id !== id);

    return service;
  }
}
