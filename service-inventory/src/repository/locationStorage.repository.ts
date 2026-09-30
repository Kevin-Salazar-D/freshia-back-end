import { PrismaClient } from "@prisma/client";
import type { 
  LocationStorageInterfaz, 
  LocationStorageGet,
  CreateLocationInterfaz
} from "../interfaces/inventory.interfaces.js";

class LocationStorageRepository {
  private dataBasePrisma: PrismaClient;

  constructor(dataBasePrisma: PrismaClient) {
    this.dataBasePrisma = dataBasePrisma;
  }

  public createLocationStorage = async (
    data: LocationStorageInterfaz
  ): Promise<CreateLocationInterfaz> => {
    return await this.dataBasePrisma.locationStorage.create({
      data,
      select: {
        id: true,
        name: true,
        isRefrigerated: true,
      },
    });
  };

  public updateLocationStorage = async (
    id: string,
    data: LocationStorageInterfaz
  ): Promise<boolean> => {
    const updateLocation = await this.dataBasePrisma.locationStorage.updateMany({
      where: { 
        id, 
        userID: data.userID 
      },
      data: {
        name: data.name,
        ...(data.isRefrigerated !== undefined && { isRefrigerated: data.isRefrigerated }),
      },
    });
    return updateLocation.count > 0;
  };

  public deleteLocationStorage = async (
    id: string, 
    userID: string
  ): Promise<boolean> => {
    const result = await this.dataBasePrisma.locationStorage.deleteMany({
      where: { 
        id, 
        userID 
      },
    });
    return result.count > 0;
  };

  public getLocationStorage = async (
  userID: string
): Promise<LocationStorageGet[]> => {
  const locations = await this.dataBasePrisma.locationStorage.findMany({
    where: { userID },
    select: {
      id: true,
      name: true,
      isRefrigerated: true,
      _count: {
        select: {
          productUsers: true,
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });

  return locations.map((loc) => ({
    id: loc.id,
    name: loc.name,
    isRefrigerated: loc.isRefrigerated,
    productsCount: loc._count.productUsers,
  }));
  
};

  public findByTypeRefrigeration = async (
    userID: string, 
    idLocation: string
  ): Promise<{ id: string; isRefrigerated: boolean } | null> => {
    return await this.dataBasePrisma.locationStorage.findFirst({
      where: { 
        id: idLocation, 
        userID: userID 
      },
      select: { 
        id: true, 
        isRefrigerated: true 
      },
    });
  };

  public findByNameAndUser = async (
    userID: string, 
    name: string
  ): Promise<{ id: string } | null> => {
    return await this.dataBasePrisma.locationStorage.findUnique({
      where: { 
        name_userID: { 
          name, 
          userID 
        } 
      },
      select: { id: true },
    });
  };

  public getLocationsByIdsAndUser = async (
    userID: string, 
    ids: string[]
  ): Promise<{ id: string; isRefrigerated: boolean }[]> => {
    return await this.dataBasePrisma.locationStorage.findMany({
      where: {
        userID,
        id: { in: ids },
      },
      select: {
        id: true,
        isRefrigerated: true,
      },
    });
  };
}

export default LocationStorageRepository;