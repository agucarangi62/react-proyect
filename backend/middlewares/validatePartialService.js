const isNonEmptyString = (value) => {
  return typeof value === "string" && value.trim().length > 0;
};

const isObject = (value) => {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);
};

export function validatePartialService(req, res, next) {
  const service = req.body;
  const errors = [];

  if (!isObject(service)) {
    return res.status(400).json({
      error: "Invalid service data",
      details: ["The request body must be an object"],
    });
  }

  // No permitir un body vacío
  if (Object.keys(service).length === 0) {
    errors.push("At least one field must be provided");
  }

  // Campos que se pueden modificar
  const allowedFields = [
    "title",
    "freelancer",
    "ubicacion",
    "description",
    "image",
    "avatar",
    "data",
    "details",
  ];

  // Validar que no se envíen propiedades desconocidas
  Object.keys(service).forEach((field) => {
    if (!allowedFields.includes(field)) {
      errors.push(`Unknown field: ${field}`);
    }
  });

  // Validar solamente los campos principales enviados
  const stringFields = [
    "title",
    "freelancer",
    "ubicacion",
    "description",
    "image",
    "avatar",
  ];

  stringFields.forEach((field) => {
    if (
      Object.hasOwn(service, field) &&
      !isNonEmptyString(service[field])
    ) {
      errors.push(`${field} must be a non-empty string`);
    }
  });

  // Validar data si fue enviada
  if (Object.hasOwn(service, "data")) {
    if (!isObject(service.data)) {
      errors.push("data must be an object");
    } else {
      const { category, price, rating, ratingCount, publishedAt, completedOrders } =
        service.data;

      if (!isNonEmptyString(category)) {
        errors.push("data.category must be a non-empty string");
      }

      if (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price <= 0
      ) {
        errors.push("data.price must be a positive number");
      }

      if (
        typeof rating !== "number" ||
        !Number.isFinite(rating) ||
        rating < 0 ||
        rating > 5
      ) {
        errors.push("data.rating must be a number between 0 and 5");
      }

      if (!Number.isInteger(ratingCount) || ratingCount < 0) {
        errors.push("data.ratingCount must be a non-negative integer");
      }

      if (
        typeof publishedAt !== "string" ||
        Number.isNaN(Date.parse(publishedAt))
      ) {
        errors.push("data.publishedAt must be a valid date");
      }

      if (!Number.isInteger(completedOrders) || completedOrders < 0) {
        errors.push("data.completedOrders must be a non-negative integer");
      }
    }
  }

  // Validar details si fue enviada
  if (
    Object.hasOwn(service, "details") &&
    !isObject(service.details)
  ) {
    errors.push("details must be an object");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Invalid service data",
      details: errors,
    });
  }

  next();
}
