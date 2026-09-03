import * as packageService
from "../services/servicePackage.service.js";



export const createPackage =
async(req,res)=>{

try{


const result =
await packageService
.createPackage(
    req.body
);



return res.status(201).json({

success:true,

message:"Package created successfully",

data:result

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





export const getPackages =
async(req,res)=>{

try{


const packages =
await packageService
.getPackages(
    req.params.serviceId
);



return res.json({

success:true,

data:packages

});


}catch(error){

return res.status(500).json({

success:false,

message:error.message

});

}

};