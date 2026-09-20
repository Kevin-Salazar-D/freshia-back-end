//ESTE EL WORKER PRINCIPAL ESTARA EN 2DO PLANO ESCUUCNAJOD EVENTOS Y EJECUNTANDOLOS DE REDIS
import type RedisConsumer from "../infrastructure/redis/redis.consumer.js";
import type RedisHandler from "./redis.event.handler.js";
import type{ UserCreatedPayload } from "./radis.typeRedis.js";
import Logger from "../config/logs.js";
class RedisWorker{

    //nuestras variable privadas
    private RedisConsumer: RedisConsumer;
    private RedisHandler: RedisHandler;
    private isRunning: boolean = false;

    //contrcutor
    constructor(redisConsumer: RedisConsumer, redisHandle: RedisHandler){
        this.RedisConsumer = redisConsumer;
        this.RedisHandler = redisHandle
    }

    //lancemos nuestro worker
    public async workerStartInventory():Promise<void>{
            //aqui vamos agregar los nombress de lo eventops
            const STREAM_NAME = "freshia.events";
            const GROUP_NAME = "inventary-service";
            const CONSUMER_INVENTARY = "inventary-consumer-location"
            //inicializamos nuestro isRunning
            this.isRunning = true;
            //CREAMOS EL GRUPO EN REDIS
            await this.RedisConsumer.createConsumerGroup(STREAM_NAME, GROUP_NAME);
            Logger.info({ stream: STREAM_NAME, group: GROUP_NAME },
                "[Worker] Worker iniciado y escuchando eventos"
            );
            //bloque para que redis vaya escuchando los eventos
            while (this.isRunning) {
                try {
                    
                    const events = await this.RedisConsumer.readEvent<UserCreatedPayload>(GROUP_NAME, CONSUMER_INVENTARY, STREAM_NAME);

                    //Ahora recorremos los evento arrojados
                    for(const event of events){
                         try {
                            //ahora accionamos el evento
                            await this.RedisHandler.dispatchEvent(event);
                            await this.RedisConsumer.ackEvent(STREAM_NAME, GROUP_NAME, event.messageId)
                        } catch (handlerError) {
                            Logger.error({ messageId: event.messageId, err: handlerError },
                            "[Worker] Error en el handler; mensaje conservado en estado pending"
                            ); 
                        }

                    }
                    
                } catch (loopError) {
                    Logger.error({ err: loopError }, "[Worker] Error en el ciclo de lectura");
                    await new Promise((resolve) => setTimeout(resolve, 2000));
                }
                
                
            }
    }

    public stopWorkerInventary ():void{
        this.isRunning = false;
        Logger.info("[Worker] Deteniendo el worker de inventario...");
    }
}

export default RedisWorker;