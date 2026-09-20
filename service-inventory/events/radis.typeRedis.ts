//UNA INTERFAZ GENERICA POARA DEVOLVER LOS DATOS LIMPIOS

interface RadisEvent<T = Record<string, any>> {
  messageId: string;   // ID autogenerado por Redis
  streamName: string;  // Nombre del Stream (ej. "freshia.events")
  nameEvent: string;   // Nombre de la acción (ej. "USER_CREATED")
  data: T;             // Payload parseado (ej. { id_user: "123" })
}

interface UserCreatedPayload{
    id_user: string
}

export type{
  RadisEvent,
  UserCreatedPayload
}