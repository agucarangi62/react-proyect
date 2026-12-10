import { test, describe, before, after } from "node:test";
import assert from "node:assert";
import app from "./app.js";

let server;
const PORT = 3456;
const BASE_URL = `http://localhost:${PORT}`;

// Antes de todos los tests, se ejecuta una vez, para levantar el servidor
before(async () => {
  return new Promise((resolve, reject) => {
    server = app.listen(PORT, () => resolve());
    server.on("error", reject);
  });
});

// Después de todos los tests, se ejecuta una vez, para cerrar el servidor
after(async () => {
  return new Promise((resolve, reject) => {
    server.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
});

describe("GET /services", () => {
  test("Debe responder con 200 y un array de servicios", async () => {
    const response = await fetch(`${BASE_URL}/services`);
    assert.strictEqual(response.status, 200);

    const json = await response.json();
    assert.ok(Array.isArray(json.data), "La respuesta debe ser un array");
  });

  test("Debe responder con 200 y un array de servicios filtrados", async () => {
    const category = "design";
    const response = await fetch(`${BASE_URL}/services?category=${category}`);
    assert.strictEqual(response.status, 200);

    const json = await response.json();
    assert.ok(json.data.length > 0, "Debe devolver al menos un servicio");
    assert.ok(
      json.data.every((service) => service.data.category === category),
      "Todos los servicios deben pertenecer a la categoría solicitada",
    );
  });

  test("No debe devolver la propiedad details en el listado de servicios", async () => {
    const response = await fetch(`${BASE_URL}/services?limit=10`);

    assert.strictEqual(response.status, 200);

    const json = await response.json();
    assert.ok(json.data.length > 0, "Debe existir al menos un servicio");

    assert.ok(
      json.data.every((service) => !Object.hasOwn(service, "details")),
      "Los servicios del listado no deben incluir details",
    );
  });
});

describe("GET /services/:id", () => {
  test("Debe responder con 200 y devolver un servicio", async () => {
    // Obtenemos un servicio existente
    const listResponse = await fetch(`${BASE_URL}/services?limit=1`);
    const listJson = await listResponse.json();

    assert.ok(listJson.data.length > 0, "Debe existir al menos un servicio");
    const serviceId = listJson.data[0].id;

    // Buscamos ese servicio por su ID
    const response = await fetch(`${BASE_URL}/services/${serviceId}`);
    assert.strictEqual(response.status, 200);

    const json = await response.json();
    assert.ok(json.service, "Debe devolver un servicio");
    assert.strictEqual(json.service.id, serviceId);
  });

  test("Debe responder con 404 si el servicio no existe", async () => {
    const response = await fetch(`${BASE_URL}/services/__id_inexistente__`);
    assert.strictEqual(response.status, 404);

    const json = await response.json();
    assert.strictEqual(json.error, "Resource not found");
  });
});

describe("POST /services", () => {
  test("Debe responder con 201 y crear un nuevo servicio", async () => {
    const newService = {
      title: "Diseño de prueba",
      freelancer: "Freelancer Test",
      ubicacion: "Argentina",
      description: "Servicio creado para testing",
      image: "test-image.jpg",
      avatar: "test-avatar.jpg",
      data: {
        category: "design",
        price: 1500,
        rating: 5,
        ratingCount: 0,
        publishedAt: new Date().toISOString(),
        completedOrders: 0,
      },
    };

    const response = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newService),
    });

    assert.strictEqual(response.status, 201);

    const json = await response.json();
    assert.ok(json.id, "El servicio debe tener un ID");
    assert.strictEqual(json.title, newService.title);
    assert.strictEqual(json.freelancer, newService.freelancer);
    assert.deepStrictEqual(json.data, newService.data);
  });

  test("Debe responder con 400 si el título está vacío", async () => {
    const invalidService = {
      title: "",
      freelancer: "Freelancer Test",
      ubicacion: "Argentina",
      description: "Descripción de prueba",
      image: "test.jpg",
      avatar: "avatar.jpg",
      data: {
        category: "design",
        price: 1000,
        rating: 4,
        ratingCount: 10,
        publishedAt: new Date().toISOString(),
        completedOrders: 0,
      },
    };

    const response = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invalidService),
    });

    assert.strictEqual(response.status, 400);
    const json = await response.json();
    assert.ok(
      json.details.includes("title must be a non-empty string"),
      "Debe indicar que el título es obligatorio",
    );
  });

  test("Debe responder con 400 si el precio es negativo", async () => {
    const invalidService = {
      title: "Servicio de prueba",
      freelancer: "Freelancer Test",
      ubicacion: "Argentina",
      description: "Descripción de prueba",
      image: "test.jpg",
      avatar: "avatar.jpg",
      data: {
        category: "design",
        price: -100,
        rating: 4,
        ratingCount: 10,
        publishedAt: new Date().toISOString(),
        completedOrders: 0,
      },
    };

    const response = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invalidService),
    });

    assert.strictEqual(response.status, 400);

    const json = await response.json();
    assert.ok(
      json.details.includes("data.price must be a positive number"),
      "Debe indicar que el precio debe ser positivo",
    );
  });

  test("Debe responder con 400 si la valoración es superior a 5", async () => {
    const invalidService = {
      title: "Servicio de prueba",
      freelancer: "Freelancer Test",
      ubicacion: "Argentina",
      description: "Descripción de prueba",
      image: "test.jpg",
      avatar: "avatar.jpg",
      data: {
        category: "design",
        price: 1000,
        rating: 6,
        ratingCount: 10,
        publishedAt: new Date().toISOString(),
        completedOrders: 0,
      },
    };

    const response = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invalidService),
    });

    assert.strictEqual(response.status, 400);

    const json = await response.json();
    assert.ok(
      json.details.includes("data.rating must be a number between 0 and 5"),
      "Debe indicar que la valoración debe estar entre 0 y 5",
    );
  });
});

describe("PUT /services/:id", () => {
  test("Debe responder con 200 y reemplazar un servicio existente", async () => {
    // Creamos un servicio para utilizarlo en la prueba
    const createResponse = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Servicio original",
        freelancer: "Freelancer Test",
        ubicacion: "Argentina",
        description: "Descripción original",
        image: "original.jpg",
        avatar: "original-avatar.jpg",
        data: {
          category: "technology",
          price: 2500,
          rating: 5,
          ratingCount: 20,
          publishedAt: new Date().toISOString(),
          completedOrders: 0,
        },
      }),
    });

    const createdService = await createResponse.json();

    // Datos que vamos a utilizar para reemplazarlo
    const replacementData = {
      title: "Servicio reemplazado",
      freelancer: "Nuevo Freelancer",
      ubicacion: "Buenos Aires",
      description: "Nueva descripción",
      image: "new-image.jpg",
      avatar: "new-avatar.jpg",
      data: {
        category: "design",
        price: 1000,
        rating: 4,
        ratingCount: 10,
        publishedAt: new Date().toISOString(),
        completedOrders: 0,
      },
    };

    const response = await fetch(`${BASE_URL}/services/${createdService.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(replacementData),
    });

    assert.strictEqual(response.status, 200);

    const json = await response.json();
    assert.strictEqual(json.id, createdService.id);

    assert.deepStrictEqual(json, {
      id: createdService.id,
      ...replacementData,
    });
  });

  test("Debe responder con 404 si el servicio no existe", async () => {
    const response = await fetch(`${BASE_URL}/services/__id_inexistente__`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Servicio de prueba",
        freelancer: "Freelancer Test",
        ubicacion: "Argentina",
        description: "Descripción de prueba",
        image: "test.jpg",
        avatar: "avatar.jpg",
        data: {
          category: "design",
          price: 1000,
          rating: 4,
          ratingCount: 10,
          publishedAt: new Date().toISOString(),
          completedOrders: 0,
        },
      }),
    });

    assert.strictEqual(response.status, 404);

    const json = await response.json();
    assert.strictEqual(json.error, "Resource not found");
  });

  test("Debe responder con 400 si los datos del servicio son inválidos", async () => {
    // Creamos un servicio válido
    const createResponse = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Servicio original",
        freelancer: "Freelancer Test",
        ubicacion: "Argentina",
        description: "Descripción original",
        image: "original.jpg",
        avatar: "original-avatar.jpg",
        data: {
          category: "design",
          price: 1000,
          rating: 4,
          ratingCount: 10,
          publishedAt: new Date().toISOString(),
          completedOrders: 0,
        },
      }),
    });

    const createdService = await createResponse.json();

    // Intentamos reemplazarlo con datos inválidos
    const invalidData = {
      title: "Servicio modificado",
      freelancer: "Nuevo Freelancer",
      ubicacion: "Buenos Aires",
      description: "Nueva descripción",
      image: "new-image.jpg",
      avatar: "new-avatar.jpg",
      data: {
        category: "design",
        price: -100,
        rating: 4,
        ratingCount: 10,
        publishedAt: new Date().toISOString(),
        completedOrders: 0,
      },
    };

    const response = await fetch(`${BASE_URL}/services/${createdService.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invalidData),
    });

    assert.strictEqual(response.status, 400);

    const json = await response.json();
    assert.ok(json.details.includes("data.price must be a positive number"));

    // Comprobamos que el servicio original no haya sido modificado
    const getResponse = await fetch(
      `${BASE_URL}/services/${createdService.id}`,
    );
    const updatedJson = await getResponse.json();

    assert.strictEqual(updatedJson.service.title, "Servicio original");
    assert.strictEqual(updatedJson.service.data.price, 1000);
  });
});

describe("PATCH /services/:id", () => {
  test("Debe responder con 200 y actualizar parcialmente un servicio", async () => {
    // Creamos un servicio para utilizarlo en la prueba
    const createResponse = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Servicio original",
        freelancer: "Freelancer Test",
        ubicacion: "Argentina",
        description: "Descripción original",
        image: "original.jpg",
        avatar: "original-avatar.jpg",
        data: {
          category: "design",
          price: 1000,
          rating: 4,
          ratingCount: 10,
          publishedAt: new Date().toISOString(),
          completedOrders: 0,
        },
      }),
    });

    const createdService = await createResponse.json();

    // Modificamos solamente el título
    const response = await fetch(`${BASE_URL}/services/${createdService.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Servicio actualizado",
      }),
    });

    assert.strictEqual(response.status, 200);

    const json = await response.json();
    assert.strictEqual(json.title, "Servicio actualizado");

    // Comprobamos que las demás propiedades permanezcan intactas
    assert.strictEqual(json.freelancer, createdService.freelancer);
    assert.strictEqual(json.description, createdService.description);
    assert.deepStrictEqual(json.data, createdService.data);
  });

  test("Debe responder con 404 si el servicio no existe", async () => {
    const response = await fetch(`${BASE_URL}/services/__id_inexistente__`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Título actualizado",
      }),
    });

    assert.strictEqual(response.status, 404);

    const json = await response.json();
    assert.strictEqual(json.error, "Resource not found");
  });

  test("Debe responder con 400 si el precio enviado es negativo", async () => {
    // Creamos un servicio válido
    const createResponse = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Servicio original",
        freelancer: "Freelancer Test",
        ubicacion: "Argentina",
        description: "Descripción original",
        image: "original.jpg",
        avatar: "original-avatar.jpg",
        data: {
          category: "design",
          price: 1000,
          rating: 4,
          ratingCount: 10,
          publishedAt: new Date().toISOString(),
          completedOrders: 0,
        },
      }),
    });

    const createdService = await createResponse.json();

    // Intentamos modificarlo con un precio inválido
    const response = await fetch(`${BASE_URL}/services/${createdService.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: {
          category: "design",
          price: -100,
          rating: 4,
          ratingCount: 10,
          publishedAt: new Date().toISOString(),
          completedOrders: 0,
        },
      }),
    });

    assert.strictEqual(response.status, 400);

    const json = await response.json();

    assert.ok(json.details.includes("data.price must be a positive number"));

    // Comprobamos que el precio original no haya cambiado
    const getResponse = await fetch(
      `${BASE_URL}/services/${createdService.id}`,
    );
    const updatedJson = await getResponse.json();

    assert.strictEqual(updatedJson.service.data.price, 1000);
  });

  test("Debe responder con 400 si el body está vacío", async () => {
    const response = await fetch(`${BASE_URL}/services/__id_inexistente__`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    assert.strictEqual(response.status, 400);

    const json = await response.json();
    assert.ok(json.details.includes("At least one field must be provided"));
  });

  test("Debe responder con 400 si se envía una propiedad desconocida", async () => {
    const response = await fetch(`${BASE_URL}/services/__id_inexistente__`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        unknownField: "Valor de prueba",
      }),
    });

    assert.strictEqual(response.status, 400);

    const json = await response.json();
    assert.ok(
      json.details.includes("Unknown field: unknownField"),
      "Debe indicar que la propiedad no está permitida",
    );
  });
});

describe("DELETE /services/:id", () => {
  test("Debe responder con 200 y eliminar un servicio existente", async () => {
    // Creamos un servicio para utilizarlo en la prueba
    const createResponse = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Servicio para eliminar",
        freelancer: "Freelancer Test",
        ubicacion: "Argentina",
        description: "Servicio de prueba",
        image: "test.jpg",
        avatar: "avatar.jpg",
        data: {
          category: "design",
          price: 1000,
          rating: 4,
          ratingCount: 10,
          publishedAt: new Date().toISOString(),
          completedOrders: 0,
        },
      }),
    });

    const createdService = await createResponse.json();

    // Eliminamos el servicio
    const response = await fetch(`${BASE_URL}/services/${createdService.id}`, {
      method: "DELETE",
    });

    assert.strictEqual(response.status, 200);

    const json = await response.json();
    assert.strictEqual(json.message, "Resource deleted");

    // Comprobamos que realmente haya sido eliminado
    const getResponse = await fetch(
      `${BASE_URL}/services/${createdService.id}`,
    );

    assert.strictEqual(getResponse.status, 404);
  });

  test("Debe responder con 404 si el servicio no existe", async () => {
    const response = await fetch(`${BASE_URL}/services/__id_inexistente__`, {
      method: "DELETE",
    });

    assert.strictEqual(response.status, 404);

    const json = await response.json();
    assert.strictEqual(json.error, "Resource not found");
  });
});
