// Rutas de actores
import { Router } from "express";
import * as actorController from "./controller.js";

export const ActorRoutes = Router();

ActorRoutes.post("/actor", actorController.handleInsertActorRequest);
ActorRoutes.get("/actores", actorController.handleGetActoresRequest);
ActorRoutes.get("/actor/:id", actorController.handleGetActorByIdRequest);

// Se usa query string (?pelicula=ID) para obtener actores de una película.
// Razón: Express trata /actor/:id y /actor/:pelicula como el mismo patrón (/actor/:param),
// por lo que solo se ejecutaría la primera ruta registrada.
// Con query string ambas funcionalidades coexisten sin conflictos:
//   GET /api/actor/:id         -> obtiene un actor por su _id
//   GET /api/actores?pelicula=ID -> obtiene actores de una película
//   GET /api/actores           -> obtiene todos los actores

export default ActorRoutes;
