/*
  Esto es solo practica de node.js nativo, nada que ver aqui
*/

import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { json } from "node:stream/consumers";

process.loadEnvFile(); // Leer automaticamente el archivo .env y poner en el process.env todas las variables
const port = process.env.PORT ?? 3000;

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

const users = [
  { id: 1, name: "Juan" },
  { id: 2, name: "Pedro" },
  { id: 3, name: "Maria" },
  { id: 5, name: "Jorge" },
  { id: 6, name: "Luis" },
  { id: 7, name: "Ana" },
  { id: 8, name: "Luisa" },
];

const server = createServer(async (req, res) => {
  const { method, url } = req;

  // Dividimos la url entre el pathname y el query
  const [pathname, querystring] = url.split("?");

  const searchParams = new URLSearchParams(querystring);

  if (method === "GET") {
    if (pathname === "/users") {
      if (
        Number.isNaN(Number(searchParams.get("limit"))) ||
        Number.isNaN(Number(searchParams.get("offset")))
      ) {
        return sendJson(res, 400, { error: "Invalid request" });
      }

      const limit = Number(searchParams.get("limit") ?? 10); // Si no viene el limit, por defecto es 10
      const offset = Number(searchParams.get("offset") ?? 0); // Si no viene el offset, por defecto es 0

      const paginatedUsers = users.slice(offset, offset + limit);

      return sendJson(res, 200, paginatedUsers);
    }

    if (pathname === "/health") {
      return sendJson(res, 200, { status: "ok", uptime: process.uptime() });
    }
  }

  if (method === "POST") {
    if (pathname === "/users") {
      const body = await json(req);

      if (!body || !body.name) {
        return sendJson(res, 400, { error: "Invalid request" });
      }

      const newUser = {
        id: randomUUID(),
        name: body.name,
      };

      users.push(newUser);

      return sendJson(res, 201, newUser);
    }
  }

  if (method !== "GET") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  return sendJson(res, 404, { error: "Not found" });
});

server.listen(port, () => {
  const address = server.address();
  console.log(`Server listening on http://localhost:${address.port}`);
});
