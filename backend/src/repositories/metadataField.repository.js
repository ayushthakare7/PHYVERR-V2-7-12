import prisma from "../db.js";


export const createMetadataField = async(data)=>{

    return prisma.metadataField.create({
        data
    });

};



export const findMetadataFieldsBySubcategory =
async(subcategoryId)=>{

    return prisma.metadataField.findMany({

        where:{
            subcategoryId
        },

        orderBy:{
            createdAt:"asc"
        }

    });

};



export const findSubcategoryById =
async(id)=>{

    return prisma.subcategory.findUnique({

        where:{
            id
        }

    });

};