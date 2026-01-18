"use client"
import { AppContextType, AppProviderProps, User } from "@/type"
import { useState,useContext, createContext, useEffect } from "react"
import toast, { Toaster } from "react-hot-toast" 
import axios from 'axios'
import Cookies from "js-cookie"
export const UTILS_SERVICE = "http://localhost:5001"
export const AUTH_SERVICE = "http://localhost:5000"
export const USER_SERVICE = "http://localhost:5002"
export const  JOB_SERVICE = "http://localhost:5003"


const AppContext = createContext<AppContextType | undefined >(undefined);

export const AppProvider: React.FC<AppProviderProps> = ({ children })=>{
     const [user,setUser] = useState<User|null>("");
     const [isAuth, setIsAuth] = useState(false);
     const [loading, setLoading] = useState(true);
     const [btnLoading, setBtnLoading] = useState(false);

     const token = Cookies.get("token");

    async function fetchUser(){
        try{
            const { data } = await axios.get(`${USER_SERVICE}/api/user/me`,{
                headers:{
                    Authorization: `Bearer ${token}`
                }
            });
            setUser(data);
            setIsAuth(true);
        }catch(error:any){
            console.log(error);
            setIsAuth(false);
        } finally {
            setLoading(false);
        }
    };

    async function logoutUser(){
        Cookies.set("token","");
        setUser(null);
        setIsAuth(false);
        toast.success("Logged out successfully.");
    }

    useEffect(()=>{
        fetchUser();
    },[]);


     return (
        <AppContext.Provider value={{ 
            user, 
            loading, 
            btnLoading , 
            isAuth,
            setUser, 
            setIsAuth, 
            setLoading,
            logoutUser
        }}>
            { children }
            <Toaster/>
        </AppContext.Provider>
     )
};


export const useAppData = ():AppContextType => {

    const context = useContext(AppContext);

    if(!context){
        throw new Error("useAppData must be used within AppProvider");
    }

    return context;
}