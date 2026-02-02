"use client";
import React, { useState, useEffect } from 'react';
import { useParams } from "next/navigation"
import Cookies from "js-cookie";
import { useAppData } from "@/context/AppContext";
import Loading from "@/components/loading";
import { Card } from "@/components/ui/card";
import Company from "@/types"
import { JOB_SERVICE } from "@/context/AppContext";
import { Globe,Briefcase } from "lucide-react";
import Link from "next/link"
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

const CompanyPage = ()=>{

    const { id } = useParams();
    const token = Cookies.get("token");
    const { user, isAuth } = useAppData();
    const [ loading, setLoading ] = useState(false);
    const [btnLoading, setBtnLoading] = useState(false);
    const [company, setCompany] = useState<Company|null>(null);

    const [ isUpdatedModalOpen, setIsUpdateModalOpen] = useState(false);
    const [ selectedJob, setSelectedJob] = useState<Job | null>(null);

    const addModalRef = useRef<HTMLButtonElement>(null);
    const updateModalRef = useRef<HTMLButtonElement>(null);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [role, setRole] = useState("");
    const [salary, setSalary] = useState("");
    const [location, setLocation] = useState("");
    const [openings, setOpenings] = useState("");
    const [jobType, setJobType] = useState("");
    const [workLocation, setWorkLocation] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [companyId,]

    async function fetchCompany(){
        try {
            setLoading(true);
            const {data} = await axios.get(`${JOB_SERVICE}/api/job/company/${id}`);
            setCompany(data);
        }catch(error)
        {
            console.log(error);
        }finally {
            setLoading(false);
        }
    }

    useEffect(()=>{
        fetchCompany()
    },[id]);

    if(loading) return <Loading/>

    const isRecruiterOwner =  user && company && user.user_id === company.recruiter_id;

    const clearInput = ()=>{
        setTitle("");
        setDescription("");
        setRole("");
        setSalary("");
        setLocation("");
        setOpenings("");
        setJobType("");
        setWorkLocation("");
        setIsActive(true);
    };

    const addJobHandler = async()=>{

        setBtnLoading(true);
        try {
            const jobData = { 
                title,description,role,salary:Number(salary),
                location, openings: Number(openings),
                jobType, workLocation, companyId:id
            }

            await axios.post(`${JOB_SERVICE}/api/job/new`, jobData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            toast.success("New job posted successfully");
            fetchCompany();
            clearInput();

            addModalRef.current?.click();

        }catch(error:any)
        {
            console.log(error);
            toast.error(error.response.data.message);
        }finally {
            setBtnLoading(false);
        }
    }

    const deleteHandler = async(jobId: number)=>{
        if(confirm("Are you sure you want to delete this job?")){
            setBtnLoading(true);
            try {
                await axios.delete(`${JOB_SERVICE}/api/job/${jobId}`,{
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                toast.success("Job has been deleted");
            }catch(error){
                toast.error(error.response.data.message);
            }finally {
                setBtnLoading(false);
            }
        }
    }

    const handleOpenUpdateModal = (job: Job) =>{
        setSelectedJob(job);
        setTitle(job.title);
        setDescription(job.description);
        setRole(job.role);
        setSalary(String(job.salary || ""));
        setLocation(job.location || "");
        setOpenings(String(job.response));
        setJobType(job.jobType);
        setIsActive(job.is_active);
        setIsUpdatedModalOpen(true);
    }

    const handleCloseUpdateModal=()=>{
        setIsUpdatedModalOpen(false);
        setSelectedJob(null);
        clearInput();
    }


    const updateJobHandler = async()=>{
        if(!selectedJob) return;
        try {

            const updateData = {
                title,
                description,
                role,
                salary: Number(salary),
                location,
                openings:Number(openings),
                job_type,
                work_location,
                company_id:id,
                is_active
            }

            await axios.put(`${JOB_SERVICE}/api/job/${selectedJob.job_id}`,updateData,{
                headers:{
                    Authorization: `Bearer ${token}`
                },
            });

            toast.success("Job updated successfully.");
            fetchCompany();
            handleCloseUpdateModal();

        }catch(error:any)
        {
            toast.error(error.response.data.message);
        }finally {
            setBtnLoading(false);
        }
    }


    

    return (
        <div className="min-h-screen bg-secondary/30">
            {
                company && <div className="max-w-6xl mx-auto px-4 py-8">
                    <Card className="overflow-hidden shadow-lg border-2 mb-8">
                        <div className="h-32 bg-blue-600">
                            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16">
                                <div className="w-32 h-32 rounded-2xl border-4 border-background overflow-hidden shadow-xl bg-background shrink-0">
                                    <img 
                                        src={company.logo} 
                                        alt="" 
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="flex-1 md:mb-4 ">
                                    <h1 className="text-3xl font-bold mb-2">{company.name}</h1>
                                    <p className="text-base leading-relaxed opacity-80 max-w-3xl">
                                        {company.description}
                                    </p>
                                </div>
                                <Link href={company.website}  target="_blank" className="md:mb-4">
                                    <Button className="gap-2">
                                        <Globe size={18} /> Visit Website
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Card>

                    <Dialog>
                        {/* */}
                        <Card className="shadow-lg border-2 overflow-hidden">
                            <div className="bg-blue-600 border-b p-6">
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                                            <Briefcase size={20} className="text-blue-600"/>
                                        </div>
                                    </div>
                                    <h2 className="text-2xl font-bold">Open Positionss</h2>
                                    <p className="text-sm font-bold">{company.job}</p>
                                </div>
                            </div>
                        </Card>
                    </Dialog>

                </div>
            }
        </div>
    )
}

export default CompanyPage;