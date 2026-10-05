import pino from "pino";
import fs from 'fs';

//obtenemos la fecha acrtual
const currentTime = new Date();
const currentTimeString: string = currentTime.toISOString();
const daySplit: string[] = currentTimeString.split("T");
const currentDay: string = daySplit[0] || "fecha-desconocida";

//definimos la ruta donde ira el log
const folderPath = "./logs";
const filePath = `${folderPath}/${currentDay}.log`;

//validamos que la carpeta exista
if(!fs.existsSync(folderPath)) fs.mkdirSync(folderPath);


//una vez validada la carpeta creammos pino
const Logger = pino({
    transport:{
        targets:[
            {
                target: "pino-pretty",
                options: 
                { 
                    colorize: true ,
                    translateTime: 'SYS:standard', 
                }
            },
            {
                target: "pino/file",
                options: { destination: filePath, append: true }
            },
           
        ]
    }
    
});

export default Logger;