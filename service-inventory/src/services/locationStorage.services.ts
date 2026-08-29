import type { LocationStorageInterfaz, LocationStorage } from "../interfaces/inventory.interfaces.js";
import type LocationStorageRepository from "../repository/locationStorage.repository.js";
import { HttpError } from "../utils/http.error.js";

class LocationStorageService {

    private locationRepository: LocationStorageRepository;

    constructor(locationRepository: LocationStorageRepository) {
        this.locationRepository = locationRepository;
    }

    public async createLocationStorage(data: LocationStorageInterfaz): Promise<LocationStorage> {
        if (!data.name || !data.userID) throw new HttpError(400, "Error: no se proporcionó un nombre o usuario para la nueva locación.");
        
        const verifyLocation = await this.locationRepository.verifyLocationStorage(data.userID, data.name);
        if (verifyLocation) throw new HttpError(409, "Locación repetida. Intente con otra.");

        return await this.locationRepository.createLocationStorage(data);
    } 

    public async updateLocationStorage(id: string, data: LocationStorageInterfaz): Promise<boolean> {
        if (!id || !data.name || !data.userID) throw new HttpError(400, "Error: no se proporcionaron los datos solicitados.");
        
        const verifyLocation = await this.locationRepository.verifyLocationStorage(data.userID, data.name);
        if (verifyLocation) throw new HttpError(409, "Locación repetida. No puedes nombrar una locación con un nombre en uso.");

        const wasUpdated = await this.locationRepository.updateLocationStorage(id, data);
        
        if (!wasUpdated) throw new HttpError(404, "La locación no existe o no tienes permisos para modificarla.");

        return wasUpdated;
    }
    
    public async deleteLocationStorage(id: string, userID: string): Promise<boolean> {
        if (!id || !userID) throw new HttpError(400, "Error: no se proporcionaron los datos para borrar.");
        
        const wasDeleted = await this.locationRepository.deleteLocationStorage(id, userID);
        if (!wasDeleted) throw new HttpError(404, "La locación no existe o no tienes permisos para borrarla.");

        return wasDeleted;
    }

    public async getLocationStorage(userID: string): Promise<LocationStorage[]> {
        if (!userID) throw new HttpError(400, "Error: se requiere el identificador del usuario.");

        const getData = await this.locationRepository.getLocationStorage(userID);
        if (getData.length === 0) throw new HttpError(404, "No hay locaciones por mostrar.");

        return getData;
    }
}

export default LocationStorageService;