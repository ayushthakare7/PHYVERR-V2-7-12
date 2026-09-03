import * as metadataService
from "../services/metadataField.service.js";



export const createMetadataField =
async(req,res)=>{

try{


const field =
await metadataService
.createMetadataField(
    req.body
);


return res.status(201).json({

    success:true,

    data:field

});


}catch(error){


return res
.status(error.statusCode || 500)
.json({

success:false,

message:error.message

});


}

};





export const getMetadataFields =
async(req,res)=>{

try{


const fields =
await metadataService
.getMetadataFields(
    req.params.subcategoryId
);


return res.json({

success:true,

data:fields

});


}catch(error){

return res.status(500).json({

success:false,

message:error.message

});

}

};