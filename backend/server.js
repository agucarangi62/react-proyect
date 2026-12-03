import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { json } from "node:stream/consumers";

process.loadEnvFile(); // Leer automaticamente el archivo .env y poner en el process.env todas las variables
const port = process.env.PORT ?? 3000;

function sendJson(res, statusCode, data){
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
}

const users = [
    {id: 1, name: 'Juan'},
    {id: 2, name: 'Pedro'},
    {id: 3, name: 'Maria'}
]

const server = createServer(async (req, res) => {
    const { method, url } = req;

    if(method === 'GET'){
        if(url === '/users'){
            return sendJson(res, 200, users);
        }
    
        if(url === '/health'){
            return sendJson(res, 200, {status: 'ok', uptime: process.uptime()})
        }
    }

    if(method === 'POST'){
        if(url === '/users'){
            const body = await json(req)

            if(!body || !body.name){
                return sendJson(res, 400, {error: 'Invalid request'});
            }

            const newUser = {
                id: randomUUID(),
                name: body.name
            }

            users.push(newUser);

            return sendJson(res, 201, newUser);
        }
    }

    if(method !== 'GET'){
        return sendJson(res, 405, {error: 'Method not allowed'})
    }


    return sendJson(res, 404, {error: 'Not found'})
})

server.listen(port, () => {
    const address = server.address();
    console.log(`Server listening on http://localhost:${address.port}`)
})