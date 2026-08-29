import type { LocationStorageInterfaz, LocationStorage } from "../interfaces/inventory.interfaces.js";
import { PrismaClient } from "@prisma/client";

class LocationStorageRepository {

    private dataBasePrisma: PrismaClient;

    constructor(dataBasePrisma: PrismaClient) {
        this.dataBasePrisma = dataBasePrisma;
    }

    public createLocationStorage = async (data: LocationStorageInterfaz): Promise<LocationStorage> => {
        const newLocationStorage = await this.dataBasePrisma.locationStorage.create({
            data: data,
        });

        return newLocationStorage;
    }

   public updateLocationStorage = async (id: string, data: LocationStorageInterfaz): Promise<boolean> => {

    const updateLocation = await this.dataBasePrisma.locationStorage.updateMany({
        where: {
            id: id,
            userID: data.userID,
            status: true 
        },
        data: {
            name: data.name
        }
    });
    
    return updateLocation.count > 0;
}

    public deleteLocationStorage = async (id: string, userID: string): Promise<boolean> => {
    const result = await this.dataBasePrisma.locationStorage.updateMany({
        where: { 
            id: id, 
            userID: userID, 
            status: true 
        },
        data: { status: false }
    });
    
    
    return result.count > 0; 
}

    public getLocationStorage = async (userID: string): Promise<LocationStorage[]> => {
        return this.dataBasePrisma.locationStorage.findMany({
            where: {
                userID: userID,
                status: true
            }
        });
    }

    public verifyLocationStorage = async (userID: string, nameLocation: string): Promise<boolean> => {
        const existingLocation = await this.dataBasePrisma.locationStorage.findFirst({
             where: {
                userID: userID,
                name: nameLocation,
                status: true
             }
        });

        return existingLocation !== null;
    };
}

export default LocationStorageRepository;