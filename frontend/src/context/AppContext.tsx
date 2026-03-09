"use client"
import { AppContextType, AppProviderProps, User } from "@/type"
import { useState,useContext, createContext, useEffect } from "react"
import toast, { Toaster } from "react-hot-toast" 
import axios from 'axios'
import Cookies from "js-cookie"
import { Application } from "@/type"
export const UTILS_SERVICE = "http://localhost:5001"
export const AUTH_SERVICE = "http://localhost:5000"
export const USER_SERVICE = "http://localhost:5002"
export const  JOB_SERVICE = "http://localhost:5003"
export const PAYMENT_SERVICE = "http://localhost:5004"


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

    async function updateProfilePic(formData:any){
        try{
            const { data } = await  axios.put(`${USER_SERVICE}/api/user/update/pic`,formData,{
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            toast.success(data.message);
            fetchUser();
        }catch(error:any)
        {
            toast.error(error.response.data.message);
        }finally{
            setLoading(false);
        }
    }


    async function updateResume(formData:any){
        try{
            const { data } = await  axios.put(`${USER_SERVICE}/api/user/update/resume`,formData,{
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            toast.success(data.message);
            fetchUser();
        }catch(error:any)
        {
            toast.error(error.response.data.message);
        }finally{
            setLoading(false);
        }
    }

    async function updateUser(name:string,phoneNumber:string,bio:string){
        setBtnLoading(true);
        try{

            const { data } = await axios.put(`${USER_SERVICE}/api/user/update/profile`,{
                name,phoneNumber, bio
            },{
                headers:{
                    Authorization: `Bearer ${token}`,
                },
            });

            toast.success(data.message);
            fetchUser();

        }catch(error:any)
        {
            toast.error(error.response.data.message);
        }finally {
            setBtnLoading(false);
        }
    }

    async function logoutUser(){
        Cookies.set("token","");
        setUser(null);
        setIsAuth(false);
        toast.success("Logged out successfully.");
    }

    async function addSkill(
        skill: string,
        setSkill: React.Dispatch<React.SetStateAction<string>>
    ){
        setBtnLoading(true);
        try{

            const { data } = await axios.post(`${USER_SERVICE}/api/user/skill/add`,
                {
                    skillName:skill
                },{
                headers:{
                    Authorization: `Bearer ${token}`,
                }
            })
            toast.success(data.message);
            setSkill("");
            fetchUser();
        }catch(error:any)
        {
            toast.error(error.response.data.message);
        }finally{
            setBtnLoading(false);
        }
    }

    async function removeSkill(
        skill: string,
    ){
      
        try{

            const { data } = await axios.put(`${USER_SERVICE}/api/user/skill/delete`,
                {
                    skillName:skill
                },{
                headers:{
                    Authorization: `Bearer ${token}`
                },
            });
            toast.success(data.message);
            fetchUser();
        }catch(error:any)
        {
            toast.error(error.response.data.message);
        }
    }

    const [applications, setApplications] = useState<Application[] | null>(null);

    async function fetchApplications(){
        try {
            const { data } = await axios.get(`${USER_SERVICE}/api/user/application/all`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            setApplications(data as Application[]);
        }catch(error)
        {
            console.log(error);
        }
    }

    async function applyJob(job_id:number){
        setBtnLoading(true);
        try{
            const { data } = await axios.post(`${USER_SERVICE}/api/user/apply/job`,{ job_id },
                {
                    headers:{
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            toast.success(data.message)
            fetchApplications();

        }catch(error:any)
        {
            toast.error(error.response.data.message);
        }finally{
            setBtnLoading(false);
        }
    }
    
    

    useEffect(()=>{
        fetchUser();
        fetchApplications();
    },[]);


     return (
        <AppContext.Provider value={{ 
            user, 
            loading, 
            btnLoading , 
            isAuth,
            applications,
            setUser, 
            setIsAuth, 
            setLoading,
            logoutUser,
            updateProfilePic,
            updateResume,
            updateUser,
            addSkill,
            removeSkill,
            applyJob,
            fetchApplications,
        }}>
            { children }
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