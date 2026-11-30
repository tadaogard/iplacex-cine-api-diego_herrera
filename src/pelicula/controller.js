// Controlador de películas
import { ObjectId } from "mongodb";
import { Pelicula } from "./pelicula.js";
import { db } from "../common/db.js";

const DATABASE_NAME = "cine-db";
const COLLECTION_NAME = "peliculas";
export const peliculaCollection = db.collection(COLLECTION_NAME);

// POST /pelicula - insertar una película
export const handleInsertPeliculaRequest = async (req, res) => {
  try {
    const { nombre, generos, anioEstreno } = req.body;

    const nuevaPelicula = {
      [Pelicula._id]: new ObjectId(),
      [Pelicula.nombre]: String(nombre),
      [Pelicula.géneros]: Array.isArray(generos) ? generos : [],
      [Pelicula.anioEstreno]: parseInt(anioEstreno, 10)
    };

    peliculaCollection
      .insertOne(nuevaPelicula)
      .then((resultado) => {
        res.status(201).json(nuevaPelicula);
      })
      .catch((error) => {
        res.status(500).json({ error: error.message });
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /peliculas - obtener todas las películas
export const handleGetPeliculasRequest = async (req, res) => {
  peliculaCollection
    .find({})
    .toArray()
    .then((peliculas) => {
      res.status(200).json(peliculas);
    })
    .catch((error) => {
      res.status(500).json({ error: error.message });
    });
};

// GET /pelicula/:id - obtener una película por su _id
export const handleGetPeliculaByIdRequest = async (req, res) => {
  let oid;
  try {
    oid = new ObjectId(req.params.id);
  } catch (error) {
    return res.status(400).json({ error: "Id mal formado" });
  }

  peliculaCollection
    .findOne({ _id: oid })
    .then((pelicula) => {
      if (!pelicula) {
        return res.status(404).json({ error: "Película no encontrada" });
      }
      res.status(200).json(pelicula);
    })
    .catch((error) => {
      res.status(500).json({ error: error.message });
    });
};

// PUT /pelicula/:id - actualizar una película por su _id
export const handleUpdatePeliculaByIdRequest = async (req, res) => {
  let oid;
  try {
    oid = new ObjectId(req.params.id);
  } catch (error) {
    return res.status(400).json({ error: "Id mal formado" });
  }

  const { nombre, generos, anioEstreno } = req.body;
  const actualizacion = { $set: {} };
  if (nombre !== undefined) actualizacion.$set[Pelicula.nombre] = String(nombre);
  if (generos !== undefined) actualizacion.$set[Pelicula.géneros] = Array.isArray(generos) ? generos : [];
  if (anioEstreno !== undefined) actualizacion.$set[Pelicula.anioEstreno] = parseInt(anioEstreno, 10);

  peliculaCollection
    .updateOne({ _id: oid }, actualizacion)
    .then((resultado) => {
      if (resultado.matchedCount === 0) {
        return res.status(404).json({ error: "Película no encontrada" });
      }
      res.status(200).json({ mensaje: "Película actualizada", cambios: actualizacion.$set });
    })
    .catch((error) => {
      res.status(500).json({ error: error.message });
    });
};

// DELETE /pelicula/:id - eliminar una película por su _id
export const handleDeletePeliculaByIdRequest = async (req, res) => {
  let oid;
  try {
    oid = new ObjectId(req.params.id);
  } catch (error) {
    return res.status(400).json({ error: "Id mal formado" });
  }

  peliculaCollection
    .deleteOne({ _id: oid })
    .then((resultado) => {
      if (resultado.deletedCount === 0) {
        return res.status(404).json({ error: "Película no encontrada" });
      }
      res.status(200).json({ mensaje: "Película eliminada" });
    })
    .catch((error) => {
      res.status(500).json({ error: error.message });
    });
};
