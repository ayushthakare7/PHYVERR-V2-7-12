import * as categoryService 
from "../services/category.service.js";



export const createCategory = async(req,res)=>{

try{


const category =
await categoryService.createCategory(
    req.body
);



res.status(201).json({

    success:true,

    data:category

});


}catch(error){

res.status(error.statusCode || 500)
.json({

success:false,

message:error.message

});

}

};





export const getCategories = async(req,res)=>{

try{


const categories =
await categoryService.getCategories();


res.json({

success:true,

data:categories

});


}catch(error){

res.status(500).json({

success:false,

message:error.message

});

}

};






export const createSubcategory = async(req,res)=>{

try{


const subcategory =
await categoryService.createSubcategory(
    req.body
);


res.status(201).json({

success:true,

data:subcategory

});


}catch(error){

res.status(error.statusCode || 500)
.json({

success:false,

message:error.message

});

}

};





export const getSubcategories = async(req,res)=>{

try{


const data =
await categoryService.getSubcategories(
    req.params.categoryId
);


res.json({

success:true,

data

});


}catch(error){

res.status(500).json({

success:false,

message:error.message

});

}

};