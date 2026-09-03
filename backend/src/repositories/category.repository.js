import prisma from "../db.js";


export const createCategory = async(data)=>{

    return prisma.category.create({
        data
    });

};



export const findCategories = async()=>{

    return prisma.category.findMany({

        where:{
            isActive:true
        },

        include:{
            subcategories:true
        },

        orderBy:{
            createdAt:"desc"
        }

    });

};



export const findCategoryById = async(id)=>{

    return prisma.category.findUnique({

        where:{
            id
        }

    });

};





export const createSubcategory = async(data)=>{

    return prisma.subcategory.create({

        data

    });

};




export const findSubcategoriesByCategory = async(categoryId)=>{

    return prisma.subcategory.findMany({

        where:{
            categoryId,
            isActive:true
        },

        orderBy:{
            createdAt:"desc"
        }

    });

};