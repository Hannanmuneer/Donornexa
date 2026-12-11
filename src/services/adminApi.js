import api from "./api";
export const adminGet=(path,params)=>api.get(`/admin/${path}`,{params}).then(r=>r.data);
export const adminPost=(path,data)=>api.post(`/admin/${path}`,data).then(r=>r.data);
export const adminPut=(path,data)=>api.put(`/admin/${path}`,data).then(r=>r.data);
export const adminPatch=(path,data)=>api.patch(`/admin/${path}`,data).then(r=>r.data);
export const downloadAdminReport=async path=>{const r=await api.get(`/admin/reports/${path}`,{responseType:"blob"});const url=URL.createObjectURL(r.data);const a=document.createElement("a");a.href=url;a.download=`donornexa-${path}.csv`;a.click();URL.revokeObjectURL(url)};
