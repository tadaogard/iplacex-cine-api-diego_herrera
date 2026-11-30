// Conexion a MongoDB Atlas - clúster eva-u3-express, base de datos cine-db
import { MongoClient } from "mongodb";
import fs from "fs";
import path from "path";

/* Leer archivo .env manualmente (sin dependencia de dotenv) */
function cargarEnv() {
  const envPath = path.resolve(".env");
  if (fs.existsSync(envPath)) {
    const contenido = fs.readFileSync(envPath, "utf8");
    const lineas = contenido.split("\n");
    for (const linea of lineas) {
      const lineaLimpia = linea.trim();
      if (lineaLimpia && !lineaLimpia.startsWith("#")) {
        const igualIndex = lineaLimpia.indexOf("=");
        if (igualIndex > 0) {
          const key = lineaLimpia.substring(0, igualIndex).trim();
          const valor = lineaLimpia.substring(igualIndex + 1).trim();
          if (key && valor && !process.env[key]) {
            process.env[key] = valor;
          }
        }
      }
    }
  }
}

cargarEnv();

const URI = process.env.MONGODB_URI;

if (!URI) {
  console.error("ERROR: No se configuró MONGODB_URI en el archivo .env");
  console.error("Edita el archivo .env y coloca tu cadena de conexión de MongoDB Atlas");
  process.exit(1);
}

//let client = null;
let db = null;
const client = new MongoClient(URI);

export async function conectarDB() {
  if (db) return db;
  await client.connect();
  console.log("You successfully connected to MongoDB!");
  return db;
}

export async function cerrarDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}

export { client, db, DATABASE_NAME, URI };
