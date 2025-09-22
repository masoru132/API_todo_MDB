import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import {buscarUsuario, crearTarea, leerTarea, editarEstado, editarTexto, borrarTarea } from "./db"

function autorizar(peticion, respuesta, siguiente) {
    let token = peticion.headers.authorization.split(" ")[1]; // Bearer

    jwt.verify(token, process.env.SECRET, (error, datos) => {
        if (!error) {
            peticion.usuario = datos.id; // el id del usuario lo tengo en el token
            return siguiente();
            
        }
        
        respuesta.status(401);
    });
}


const servidor = express();

servidor.use(cors());

servidor.use(express.json());

// Middleware de autentificación
servidor.post("/login", async (peticion, respuesta, siguiente) => {
    let { usuario, password } = peticion.body;
    if (usuario == undefined ||
        usuario.toString().trim() == "" ||
        password == undefined ||
        password.toString().trim() == "") {
        return siguiente(true);
    }
    try {
        let datos = await buscarUsuario(usuario);
        if (!datos) {
            return respuesta.sendStatus(401); // sin autorizar
        }
        let valido = await bcrypt.compare(password, datos.password);
        if (!valido) {
            return respuesta.sendStatus(403); // forbidden. Las credenciales no son válidas
        }
        let token = jwt.sign({ id: datos._id }, process.env.SECRET);
        respuesta.json({ token });

    } catch (error) {
        respuesta.status(500);
        respuesta.json({ error: "error en el servidor" });
    }
});

servidor.use(autorizar); // todas las rutas que estén debajo de esta línea pasarán por el middleware de autorización

servidor.get("/tareas", async (peticion, respuesta) => {
    try {
        let tareas = await leerTarea(peticion.usuario); //Se crea una variable esperando que se lean las tareas del usuario
        respuesta.json(tareas);
    } catch (error) {
        respuesta.status(500);
        respuesta.json({ error: "error en el servidor" });
    }
});

servidor.post("/tareas/nueva", async (peticion, respuesta, siguiente) => {
    // Validación
    let { tarea } = peticion.body;
    if (tarea == undefined || tarea.toString().trim() == "") {
        return siguiente(true);
    }

    try {
        let id = await crearTarea(tarea, peticion.usuario);
        respuesta.json({ id });
    } catch (error) {
        respuesta.status(500);
        respuesta.json({ error: "error en el servidor" });
    }

});

servidor.delete("/tareas/borrar/:id", async (peticion, respuesta, siguiente) => {
    // Validar que id sea un número
    let id = Number(peticion.params.id);
    if (!id) {
        return siguiente();
    }
    try {
        let cantidad = await borrarTarea(id);
        if (!cantidad) {
            return siguiente();
        }
        respuesta.sendStatus(204);
    } catch (error) {
        respuesta.status(500);
        respuesta.json({ error: "error en el servidor" });
    }
});

servidor.put("/tareas/actualizar/texto/:id", async (peticion, respuesta, siguiente) => {
    let id = Number(peticion.params.id);
    if (!id) {
        return siguiente();
    }
    let { tarea } = peticion.body;
    if (tarea == undefined || tarea.toString().trim() == "") {
        return siguiente(true);
    }

    try {
        let cantidad = await editarTexto(id, tarea);
        if (!cantidad) {
            return siguiente();
        }
        respuesta.sendStatus(204);
    } catch (error) {
        respuesta.status(500);
        respuesta.json({ error: "error en el servidor" });
    }
});

servidor.put("/tareas/actualizar/estado/:id", async (peticion, respuesta, siguiente) => {

    let id = Number(peticion.params.id);
    if (!id) {
        return siguiente();
    }
    try {
        let cantidad = await editarEstado(id);
        if (!cantidad) {
            return siguiente();
        }
        respuesta.sendStatus(204);
    } catch (error) {
        respuesta.status(500);
        respuesta.json({ error: "error en el servidor" });
    }
});

servidor.use((error, peticion, respuesta, siguiente) => { // al tener 4 argumentos, express lo reserva para la gestión de errores
    respuesta.status(400);
    respuesta.json({ error: "error en la petición" });
});

servidor.use((peticion, respuesta) => {
    respuesta.status(404);
    respuesta.json({ error: "recurso no encontrado :(" });
});

servidor.listen(process.env.PORT); // el puerto es el que he puesto en el fichero .env (variables de entorno)