import api from "./api";
export const getDonorProfile=()=>api.get("/donors/profile").then(r=>r.data);
export const createDonorProfile=data=>api.post("/donors/profile",data).then(r=>r.data);
export const updateDonorProfile=data=>api.put("/donors/profile",data).then(r=>r.data);
export const updateAvailability=availability=>api.patch("/donors/availability",{availability}).then(r=>r.data);
export const uploadDonorPhoto=file=>{const body=new FormData();body.append("photo",file);return api.post("/donors/photo",body).then(r=>r.data)};
export const getDonorRequests=()=>api.get("/donors/blood-requests").then(r=>r.data);
export const getDonorMatchingRequests=()=>api.get("/donors/matching-blood-requests").then(r=>r.data);
