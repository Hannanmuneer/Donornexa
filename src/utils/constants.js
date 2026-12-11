export const APP_NAME = "DonorNexa";
export const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
export const URGENCIES = ["Critical","Urgent","Normal"];
export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const ROLE_HOME = { donor:"/donor/dashboard", hospital:"/hospital/dashboard", admin:"/admin/dashboard" };
