// Servidor Express - API REST Cine Iplacex
// Autor: Diego Herrera

import express from "express";
import cors from "cors";
import { conectarDB } from "./src/common/db.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Ruta por defecto
app.get("/", (req, res) => {
  res.send("Bienvenido al cine Iplacex");
});

// Iniciar servidor solo si la conexión a Atlas es exitosa
async function iniciar(puerto = PORT) {
  try {
    await conectarDB();
    console.log("Conexion exitosa a MongoDB Atlas - cine-db");

    // Rutas personalizadas con prefijo /api
    const { peliculaRoutes } = await import("./src/pelicula/routes.js");
    const { ActorRoutes } = await import("./src/actor/routes.js");

    app.use("/api", peliculaRoutes);
    app.use("/api", ActorRoutes);

    const server = app.listen(puerto, () => {
      console.log("Servidor Express escuchando en el puerto " + puerto);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE" && puerto == 3000) {
        console.log("Puerto 3000 ocupado, intentando puerto 4000...");
        server.listen(4000);
      } else {
        console.error("Error al levantar el servidor:", err.message);
        process.exit(1);
      }
    });
  } catch (error) {
    console.error("Error conectando a Atlas:", error.message);
    process.exit(1);
  }
}

iniciar();

export default app;

