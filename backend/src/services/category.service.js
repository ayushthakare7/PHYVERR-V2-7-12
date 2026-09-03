import * as categoryRepository 
from "../repositories/category.repository.js";



export const createCategory = async(data)=>{


    const category =
        await categoryRepository.createCategory(data);


    return category;

};




export const getCategories = async()=>{


    return categoryRepository.findCategories();

};





export const createSubcategory = async(data)=>{


    const category =
        await categoryRepository.findCategoryById(
            data.categoryId
        );


    if(!category){

        const error = new Error(
            "Category not found"
        );

        error.statusCode = 404;

        throw error;

    }



    return categoryRepository.createSubcategory(data);

};

export const getSubcategories = async(categoryId)=>{


    return categoryRepository
        .findSubcategoriesByCategory(
            categoryId
        );

};