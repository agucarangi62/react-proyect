import * as z from "zod";

// Comprobar que un string no esté vacío
const nonEmptyString = z
  .string()
  .refine((value) => value.trim().length > 0, {
    message: "must be a non-empty string",
  });

export const serviceSchema = z.looseObject({
  // Propiedades principales
  title: nonEmptyString,
  freelancer: nonEmptyString,
  ubicacion: nonEmptyString,
  description: nonEmptyString,
  image: nonEmptyString,
  avatar: nonEmptyString,

  // Información del servicio
  data: z.looseObject({
    category: nonEmptyString,

    price: z
      .number()
      .refine((value) => Number.isFinite(value) && value > 0, {
        message: "must be a positive number",
      }),

    rating: z
      .number()
      .refine((value) => Number.isFinite(value) && value >= 0 && value <= 5, {
        message: "must be a number between 0 and 5",
      }),

    ratingCount: z
      .number()
      .refine((value) => Number.isInteger(value) && value >= 0, {
        message: "must be a non-negative integer",
      }),

    publishedAt: z
      .string()
      .refine((value) => !Number.isNaN(Date.parse(value)), {
        message: "must be a valid date",
      }),

    completedOrders: z
      .number()
      .refine((value) => Number.isInteger(value) && value >= 0, {
        message: "must be a non-negative integer",
      }),
  }),

  // Details es opcional, pero si se envía debe ser un objeto
  details: z.looseObject({}).optional(),
});
