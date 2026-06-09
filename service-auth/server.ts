import  express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import prismaDB from "./lib/prismaGlobal.js";
//leemos las variables de entorno
dotenv.config();
const app = express();
const PORT = process.env.PORT || 4001;

//Usamos los middelweres
app.use(morgan("dev")); 
app.use(cors());        
app.use(express.json());

//levantamos servidor
app.listen(PORT, ()=>{
    console.log(` Servicio AUTH de Freshia arrancando en http://localhost:${PORT}`); 
})
