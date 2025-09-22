import dotenv from "dotenv";
dotenv.config();

import { MongoClient, ObjectId } from "mongodb";

// Función para conectarnos a la BBDD
function conectar() {
    return MongoClient.connect(process.env.MONGO_URL);
}

export function buscarUsuario(usuario) {
    return new Promise((ok, ko) => {
        let conexion = null;
        conectar()
            .then(conexionMongo => {
                conexion = conexionMongo;
                let coleccion = conexion.db("api_todo").collection("usuarios");
                return coleccion.findOne({ usuario });
            })
            .then(usuario => ok(usuario))
            .catch(() => ko({ error: "error en la base de datos" }))
            .finally(() => {
                if (conexion) {
                    conexion.close();
                }
            });
    });
}

// Funciones CRUD

// Create
export function crearTarea(texto, usuario) {
    return new Promise((ok, ko) => {
        let conexion = null;
        conectar()
            .then(conexionMongo => {
                conexion = conexionMongo;
                let coleccion = conexion.db("api_todo").collection("tareas");
                return coleccion.insertOne({ texto, usuario, estado: false });
            })
            .then(({ insertedId }) => ok(insertedId))
            .catch(() => ko({ error: "error en la base de datos" }))
            .finally(() => {
                if (conexion) {
                    conexion.close();
                }
            });
    });
}

// Read 
export function leerTarea(usuario) {
    return new Promise((ok, ko) => {
        let conexion = null;
        conectar()
            .then(conexionMongo => {
                conexion = conexionMongo;
                let coleccion = conexion.db("api_todo").collection("tareas");
                return coleccion.findOne({ usuario }).toArray();
            })
            .then(tareas => ok(tareas))
            .catch(() => ko({ error: "error en la base de datos" }))
            .finally(() => {
                if (conexion) {
                    conexion.close();
                }
            });
    });
}
// Update (estado)
export function editarEstado(id) {
    return new Promise((ok, ko) => {
        let conexion = null;
        let coleccion = null;
        conectar()
            .then(conexionMongo => {
                conexion = conexionMongo;
                let coleccion = conexion.db("api_todo").collection("tareas");
                return coleccion.findOne({ _id: new ObjectId(id) });
    })
        .then(tarea => {
            if (!tarea){
                return ok(0);
            }
            return coleccion.updateOne({ _id: new ObjectId(id) }, { $set: { estado: !tarea.estado } });
        })
        .then(({ modifiedCount }) => ok(modifiedCount))
        .catch(() => ko({ error: "error en la base de datos" }))
        .finally(() => {
            if (conexion) {
                conexion.close();
            }
        });
});
}

// Update (texto)
export function editarTexto(id, texto) {
    return new Promise((ok, ko) => {
        let conexion = null;
        conectar()
            .then(conexionMongo => {
                conexion = conexionMongo;
                let coleccion = conexion.db("api_todo").collection("tareas");
                return coleccion.updateOne({ _id: new ObjectId(id) }, { $set: { texto } });
            })
            .then(({ modifiedCount }) => ok(modifiedCount))
            .catch(() => ko({ error: "error en la base de datos" }))
            .finally(() => {
                if (conexion) {
                    conexion.close();
                }
            });
    });
}

// Delete
export function borrarTarea(id) {
    return new Promise((ok, ko) => {
        let conexion = null;
        conectar()
            .then(conexionMongo => {
                conexion = conexionMongo;
                let coleccion = conexion.db("api_todo").collection("tareas");
                return coleccion.deleteOne({ _id: new ObjectId(id) });
            })
            .then(({ deletedCount }) => ok(deletedCount))
            .catch(() => ko({ error: "error en la base de datos" }))
            .finally(() => {
                if (conexion) {
                    conexion.close();
                }
            });
    });
}
