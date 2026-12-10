const isNonEmptyString = (value) => {
  return typeof value === "string" && value.trim().length > 0;
};

const isObject = (value) => {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);
};

export function validateService(req, res, next) {
  const service = req.body;
  const errors = [];

  if (!isObject(service)) {
    return res.status(400).json({
      error: "Invalid service data",
      details: ["The request body must be an object"],
    });
  }

  // Validar propiedades principales
  const requiredFields = [
    "title",
    "freelancer",
    "ubicacion",
    "description",
    "image",
    "avatar",
  ];

  requiredFields.forEach((field) => {
    if (!isNonEmptyString(service[field])) {
      errors.push(`${field} must be a non-empty string`);
    }
  });

  // Validar data
  if (!isObject(service.data)) {
    errors.push("data must be an object");
  } else {
    const { category, price, rating, ratingCount, publishedAt, completedOrders } =
      service.data;

    if (!isNonEmptyString(category)) {
      errors.push("data.category must be a non-empty string");
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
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

  // Details es opcional, pero si se envía debe ser un objeto
  if (service.details !== undefined && !isObject(service.details)) {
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
