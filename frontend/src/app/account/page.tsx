"use client"
import React from 'react'
import { useAppData } from '@/context/AppContext';
import Loading from '@/components/loading';
import Info from "./(components)/info"
import Skills from "@/components/skills"
import Company from "./(components)/company"

const AccountPage = () => {
    const { isAuth, user, loading, applications } = useAppData();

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
