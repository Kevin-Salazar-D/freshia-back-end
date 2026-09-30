import type { LocationStorageInterfaz, LocationStorageGet, CreateLocationInterfaz } from "../interfaces/inventory.interfaces.js";
import type LocationStorageRepository from "../repository/locationStorage.repository.js";
import { HttpError } from "../utils/http.error.js";

class LocationStorageService {
    private locationRepository: LocationStorageRepository;

    constructor(locationRepository: LocationStorageRepository) {
        this.locationRepository = locationRepository;
    }

    public async createLocationStorage(data: LocationStorageInterfaz): Promise<CreateLocationInterfaz> {
        if (!data.name || !data.userID) {
            throw new HttpError(400, "Error: no se proporcionó un nombre o usuario para la nueva locación.");
        }

        const existing = await this.locationRepository.findByNameAndUser(data.userID, data.name);
        if (existing) throw new HttpError(409, "Ya tienes una locación con ese nombre.");
        
        return await this.locationRepository.createLocationStorage(data);
    }

    public async updateLocationStorage(id: string, data: LocationStorageInterfaz): Promise<boolean> {
        if (!id || !data.name || !data.userID) {
            throw new HttpError(400, "Error: no se proporcionaron los datos solicitados.");
        }

        const existing = await this.locationRepository.findByNameAndUser(data.userID, data.name);
        if (existing && existing.id !== id) {
            throw new HttpError(409, "Ya tienes otra locación con ese nombre.");
        }

        const wasUpdated = await this.locationRepository.updateLocationStorage(id, data);
        if (!wasUpdated) throw new HttpError(404, "La locación no existe o no tienes permisos para modificarla.");
        
        return wasUpdated;
    }
    
    public async deleteLocationStorage(id: string, userID: string): Promise<boolean> {
        if (!id || !userID)throw new HttpError(400, "Error: no se proporcionaron los datos para borrar.");
        const wasDeleted = await this.locationRepository.deleteLocationStorage(id, userID);
        if (!wasDeleted) throw new HttpError(404, "La locación no existe o no tienes permisos para borrarla.");
        return wasDeleted;
    }

    public async getLocationStorage(userID: string): Promise<LocationStorageGet[]> {
        if (!userID) {
            throw new HttpError(400, "Error: se requiere el identificador del usuario.");
        }
        return await this.locationRepository.getLocationStorage(userID);
    }
}

export default LocationStorageService;