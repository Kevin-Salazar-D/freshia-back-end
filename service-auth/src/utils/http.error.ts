// Este archivo define la estructura de los errores para poder asignarles un código de estado HTTP

class HttpError extends Error {
  public statusCode: number;

  // Para definir un constructor en TS es tan simple como agregar la palabra reservada
  // constructor y ahí definimos qué parámetros contendrá.
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }

  //metodo para el formateo de errores
  public formatErrorJson() {
    return {
      success: false,
      status: this.statusCode,
      message: this.message,
      timeSkip: new Date().toISOString(),
    };
  }
}

export{
    HttpError   
}
