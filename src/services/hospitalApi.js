import api from "./api";
export const getHospitalProfile=()=>api.get("/hospitals/profile").then(r=>r.data);
export const createHospitalProfile=data=>api.post("/hospitals/profile",data).then(r=>r.data);
export const updateHospitalProfile=data=>api.put("/hospitals/profile",data).then(r=>r.data);
export const uploadHospitalLicence=file=>{const body=new FormData();body.append("licence",file);return api.post("/hospitals/licence",body).then(r=>r.data)};
export const searchEligibleDonors=params=>api.get("/hospitals/donors/search",{params}).then(r=>r.data);
