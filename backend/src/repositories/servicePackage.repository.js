import prisma from "../db.js";


export const createPackage = async(data)=>{

    return prisma.servicePackage.create({
        data
    });

};



export const findServiceById = async(serviceId)=>{

    return prisma.service.findUnique({

        where:{
            id:serviceId
        }

    });

};



export const findPackageByType = async(
    serviceId,
    type
)=>{

    return prisma.servicePackage.findUnique({

        where:{
            serviceId_type:{
                serviceId,
                type
            }
        }

    });

};



export const getPackagesByService =
async(serviceId)=>{

    return prisma.servicePackage.findMany({

        where:{
            serviceId,
            isActive:true
        },

        orderBy:{
            createdAt:"asc"
        }

    });

};