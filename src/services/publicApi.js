import api from "./api";
export const getPublicStatistics = () => api.get("/public/stats").then(r=>r.data);
export const getPublicEmergencies = () => api.get("/public/active-emergencies").then(r=>r.data);
export const getPublicCities = () => api.get("/public/cities").then(r=>r.data);
