import * as packageRepository
from "../repositories/servicePackage.repository.js";


const createError = (
    message,
    statusCode
)=>{

    const error = new Error(message);

    error.statusCode=statusCode;

    return error;

};



export const createPackage = async(data)=>{


    const service =
    await packageRepository
    .findServiceById(
        data.serviceId
    );


    if(!service){

        throw createError(
            "Service not found",
            404
        );

    }



    const existing =
    await packageRepository
    .findPackageByType(
        data.serviceId,
        data.type
    );



    if(existing){

        throw createError(
            `${data.type} package already exists`,
            409
        );

    }



    return packageRepository
    .createPackage(data);

};





export const getPackages =
async(serviceId)=>{


    return packageRepository
    .getPackagesByService(
        serviceId
    );

};