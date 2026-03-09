"use client"
import React,{ useEffect } from 'react'
import { useAppData } from '@/context/AppContext';
import { useRouter } from "next/navigation";
import Loading from '@/components/loading';
import Info from "./(components)/info";
import Skills from "@/components/skills";
import Company from "./(components)/company";
import AppliedJobs from "./(components)/appliedJobs";

const AccountPage = () => {
    const { isAuth, user, loading, applications } = useAppData();
    const router = useRouter();

    useEffect(()=>{
      if(!isAuth && !loading)
      {
          router.push("/login");
      }
    },[isAuth, router, loading]);

    if(loading) return <Loading/>;

  return (
    <>
       {
          user && <div className="w-[90%] md:w-[60%] m-auto">
             <Info user={user} isYourAccount={true} />
             { 
                user.role === "jobseeker" && (
                  <Skills user={user} isYourAccount={true}/>
                )
             }
             {
                user.role === "jobseeker" && <AppliedJobs applications={applications} />
             }
             { 
                user.role === "recruiter" && (
                  <Company/>
                )
             }
          </div>
       }
    </>
  )
}

export default AccountPage;
