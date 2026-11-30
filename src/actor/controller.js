// Controlador de actores
import { ObjectId } from "mongodb";
import { Actor } from "./actor.js";
import { db } from "../common/db.js";

const DATABASE_NAME = "cine-db";
const ACTOR_COLLECTION = "actores";
const PELICULA_COLLECTION = "peliculas";
export const actorCollection = db.collection(ACTOR_COLLECTION);
const peliculaCollection = db.collection(PELICULA_COLLECTION);

// POST /actor - insertar un actor/actriz
export const handleInsertActorRequest = async (req, res) => {
  try {
    const { idPelicula, nombre, edad, estaRetirado, premios } = req.body;

    // Validar que la película exista (por nombre)
    peliculaCollection
      .findOne({ nombre: idPelicula })
      .then((peliculaEncontrada) => {
        if (!peliculaEncontrada) {
          try {
            return peliculaCollection.findOne({ _id: new ObjectId(idPelicula) });
          } catch (e) {
            return null;
          }
        }
        return peliculaEncontrada;
      })
      .then((peliculaEncontrada) => {
        if (!peliculaEncontrada) {
          const error = new Error("La película referenciada en idPelicula no existe");
          error.statusCode = 404;
          throw error;
        }

        const nuevoActor = {
          [Actor._id]: new ObjectId(),
          [Actor.idPelicula]: String(idPelicula),
          [Actor.nombre]: String(nombre),
          [Actor.edad]: parseInt(edad, 10),
          [Actor.estaRetirado]: Boolean(estaRetirado),
          [Actor.premios]: Array.isArray(premios) ? premios : []
        };

        return actorCollection.insertOne(nuevoActor).then(() => nuevoActor);
      })
      .then((nuevoActor) => {
        res.status(201).json(nuevoActor);
      })
      .catch((error) => {
        const statusCode = error.statusCode || 500;
        res.status(statusCode).json({ error: error.message });
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /actores - obtener todos los actores
// GET /actores?pelicula=ID - obtener actores de una película por su _id
// Se usa query string (?pelicula=ID) para evitar conflicto de ruta con /actor/:id.
// Express trata /actor/:id y /actor/:pelicula como el mismo patrón (/actor/:param),
// por lo que solo se ejecutaría la primera ruta registrada.
export const handleGetActoresRequest = async (req, res) => {
  const filtro = {};
  if (req.query.pelicula) {
    filtro.idPelicula = req.query.pelicula;
  }

  actorCollection
    .find(filtro)
    .toArray()
    .then((actores) => {
      res.status(200).json(actores);
    })
    .catch((error) => {
      res.status(500).json({ error: error.message });
    });
};

// GET /actor/:id - obtener un actor por su _id
export const handleGetActorByIdRequest = async (req, res) => {
  let oid;
  try {
    oid = new ObjectId(req.params.id);
  } catch (error) {
    return res.status(400).json({ error: "Id mal formado" });
  }

  actorCollection
    .findOne({ _id: oid })
    .then((actor) => {
      if (!actor) {
        return res.status(404).json({ error: "Actor no encontrado" });
      }
      res.status(200).json(actor);
    })
    .catch((error) => {
      res.status(500).json({ error: error.message });
    });
};
