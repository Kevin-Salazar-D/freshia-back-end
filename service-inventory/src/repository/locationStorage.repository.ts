import type { LocationStorageInterfaz, LocationStorage } from "../interfaces/inventory.interfaces.js";
import { PrismaClient } from "@prisma/client";

class LocationStorageRepository {
    private dataBasePrisma: PrismaClient;

    constructor(dataBasePrisma: PrismaClient) {
        this.dataBasePrisma = dataBasePrisma;
    }

    public createLocationStorage = async (data: LocationStorageInterfaz): Promise<LocationStorage> => {
        return await this.dataBasePrisma.locationStorage.create({
            data: data,
        });
    };

    public updateLocationStorage = async (id: string, data: LocationStorageInterfaz): Promise<boolean> => {
        const updateLocation = await this.dataBasePrisma.locationStorage.updateMany({
            where: {
                id: id,
                userID: data.userID,
            },
            data: {
                name: data.name,
                ...(data.isRefrigerated !== undefined && { isRefrigerated: data.isRefrigerated }),
            },
        });
        
        return updateLocation.count > 0;
    };

    public deleteLocationStorage = async (id: string, userID: string): Promise<boolean> => {
        const result = await this.dataBasePrisma.locationStorage.deleteMany({
            where: { 
                id: id, 
                userID: userID,
            },
        });
        
        return result.count > 0; 
    };

    public getLocationStorage = async (userID: string): Promise<LocationStorage[]> => {
        return this.dataBasePrisma.locationStorage.findMany({
            where: {
                userID: userID,
            },
        });
    };

   // src/repository/locationStorage.repository.ts
    public findByNameAndUser = async ( userID: string, name: string): Promise<{ id: string } | null> => {
        return await this.dataBasePrisma.locationStorage.findUnique({
            where: {
                name_userID: {
                    name: name,
                    userID: userID,
                },
            },
                select: {
                    id: true, 
            },
     });
    };
}

export default LocationStorageRepository;