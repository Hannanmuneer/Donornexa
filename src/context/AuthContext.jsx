import {createContext,useCallback,useContext,useEffect,useMemo,useState} from "react";
import {currentUserRequest,loginRequest,registerRequest} from "../services/authApi";
const AuthContext=createContext(null);
export function AuthProvider({children}){
  const [user,setUser]=useState(null);const [loading,setLoading]=useState(true);
  const refreshUser=useCallback(async()=>{try{const data=await currentUserRequest();setUser(data.user||data.data?.user||data)}catch{setUser(null);localStorage.removeItem("donornexa_token")}finally{setLoading(false)}},[]);
  useEffect(()=>{if(localStorage.getItem("donornexa_token"))refreshUser();else setLoading(false)},[refreshUser]);
  const login=async credentials=>{const data=await loginRequest(credentials);const token=data.token||data.accessToken||data.data?.token;if(!token)throw new Error("Login response did not include an authentication token.");localStorage.setItem("donornexa_token",token);const nextUser=data.user||data.data?.user||null;if(nextUser)setUser(nextUser);else await refreshUser();return nextUser};
  const register=async payload=>registerRequest(payload);
  const logout=()=>{localStorage.removeItem("donornexa_token");setUser(null)};
  const value=useMemo(()=>({user,loading,login,register,logout,refreshUser}),[user,loading,refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used inside AuthProvider");return value}
