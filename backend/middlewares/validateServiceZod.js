import { serviceSchema } from "../schemas/serviceSchema.js";

export function validateServiceZod(req, res, next) {
  const result = serviceSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: "Invalid service data",
      details: result.error.issues.map((issue) => {
        const field = issue.path.join(".") || "body";
        return `${field} ${issue.message}`;
      }),
    });
  }

  req.body = result.data;

  next();
}
