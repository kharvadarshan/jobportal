"use client"
import React, { useState, useEffect, useRef } from 'react';
import { Job } from "@/type";
import Cookies from 'js-cookie';
import { JOB_SERVICE } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Filter,  Briefcase } from "lucide-react";
import Loading from "@/components/loading";

const location: string[] = [
    "Delhi",
    "Mumbai",
    "Banglore",
    "Hyderabad",
    "Pune",
    "Kolkata",
    "Chennai",
    "Remote"
]

const JobPage = () => {

    const [loading, setLoading] = useState(false);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [title, setTitle] = useState("");
    const [location, setLocation] = useState();

    const token = Cookies.get("token");
    const ref = useRef<HTMLButtonElement>(null);

    async function fetchJobs(){
        setLoading(true);
        try {

            const { data } = await axios.get(`${JOB_SERVICE}/api/job/all?title=${title}&location=${location}`,{
                headers:{
                    Authorization: `Bearer ${token}`,
                }
            });

            setJobs(data);

        }catch(error:any)
        {
            console.log(error);
        }finally{
            setLoading(false);
        }

    };

  return (
    <div className="min-h-screen bg-secondary/30" >
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-2">
                        Explore <span className="text-red-500">Oppertunities</span>
                    </h1>
                    <p className="text-base opacity-70">{jobs.length} jobs</p>
                </div>
                <Button className="gap-2 h-11">
                     <Filter size={18} /> Filters
                </Button>
            </div>
            {
                loading ? 
                    <Loading/> :
                <>
                  { 
                     jobs && jobs.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                { 
                                jobs.map((job)=>(
                                    <JobCard job={job} key={job.job_id}/>
                                ))}
                          </div> 
                     ) : 
                     <>
                        <div className="text-center py-16">
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                                <Briefcase size={40} className="opacity-40" />
                            </div>
                            <h3 className="text-xl font-semibold mb-2">No Jobs found</h3>
                        </div>
                     </>
                  }
                </>
            }
        </div>
    </div>
  )
}

export default JobPage;
