import * as metadataRepository
from "../repositories/metadataField.repository.js";


const createError = (
    message,
    statusCode=400
)=>{

    const error=new Error(message);

    error.statusCode=statusCode;

    return error;

};



export const createMetadataField =
async(data)=>{


    const subcategory =
    await metadataRepository
    .findSubcategoryById(
        data.subcategoryId
    );


    if(!subcategory){

        throw createError(
            "Subcategory not found",
            404
        );

    }



    return metadataRepository
    .createMetadataField(data);

};





export const getMetadataFields =
async(subcategoryId)=>{


    return metadataRepository
    .findMetadataFieldsBySubcategory(
        subcategoryId
    );

};