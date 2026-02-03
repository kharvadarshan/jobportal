"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from "next/navigation"
import Cookies from "js-cookie";
import { useAppData } from "@/context/AppContext";
import Loading from "@/components/loading";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input }  from "@/components/ui/input";
import { Company, Job } from "@/type";
import { JOB_SERVICE } from "@/context/AppContext";
import { Globe,Briefcase, Plus, DollarSign, FileText, Building2, Users, MapPin, Clock, Laptop } from "lucide-react";
import Link from "next/link"
import { Button } from "@/components/ui/button";
import { Dialog , DialogTrigger, DialogContent, DialogClose, DialogHeader, DialogFooter } from "@/components/ui/dialog";
import toast  from 'react-hot-toast'
import axios from 'axios'
import { Select, SelectItem, SelectValue, SelectTrigger, SelectContent } from "@/components/ui/select";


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
    const [companyId,setCompanyId] = useState("");


    async function fetchCompany(){
        try {
            setLoading(true);
            const { data } = await axios.get(`${JOB_SERVICE}/api/job/company/${id}`);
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

    const handleOpenUpdateModal = (job: Job) =>{
        setSelectedJob(job);
        setTitle(job.title);
        setDescription(job.description);
        setRole(job.role);
        setSalary(String(job.salary || ""));
        setLocation(job.location || "");
        setOpenings(String(job?.openings || ""));
        setJobType(job.job_type);
        setIsActive(job.is_active);
        setIsUpdatedModalOpen(true);
    }

    const handleCloseUpdateModal=()=>{
        setIsUpdatedModalOpen(false);
        setSelectedJob(null);
        clearInput();
    }

    const addJobHandler = async()=>{

        setBtnLoading(true);
        try {
            const jobData = { 
                title,description,role,salary:Number(salary),
                location, openings: Number(openings),
                job_type:jobType, work_location:workLocation, company_id:id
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
                job_type:jobType,
                work_location:workLocation,
                company_id:id,
                is_active:isActive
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


    if(loading) return <Loading/>

    const isRecruiterOwner =  user && company &&  user.user_id === company.recruiter_id;
    console.log(isRecruiterOwner);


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
                                <Link href={company.website || '#'}  target="_blank" className="md:mb-4">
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
                                    <h2 className="text-2xl font-bold text-white">Open Positionss</h2>
                                    <p className="text-sm font-bold text-white">
                                        {company.jobs?.length || 0 } active job
                                        {company.jobs?.length !== 1 ? "s" : "" }
                                    </p>
                                </div>
                            </div>

                            {
                                true && 
                                <>
                                    <DialogTrigger asChild>
                                        <Button className="gap-2">
                                            <Plus size={18}/>
                                             Post New Job
                                        </Button>
                                    </DialogTrigger>

                                    <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto ">
                                        <DialogHeader className="text-2xl flex items-center gap-2">
                                            Post a new Job
                                        </DialogHeader>
                                         <div className="space-y-5 py-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="title" className="text-sm font-medium flex items-center gap-2">
                                                    <Briefcase size={16} /> Job Title
                                                </Label>
                                                <Input
                                                 id="title"
                                                 type="text"
                                                 placeholder="Enter Job Title" 
                                                 className="h-11"
                                                 value={title}
                                                 onChange={(e)=>setTitle(e.target.value)}  
                                                />
                                            </div>
                                            <div>
                                               <Label htmlFor="description" className="text-sm font-medium">
                                                    <span className="flex items-center gap-2">
                                                        <FileText size={16} /> Description
                                                    </span>
                                               </Label>
                                               <Input
                                                 id="description"
                                                 type="text"
                                                 placeholder="Enter Description" 
                                                 className="h-11"
                                                 value={description}
                                                 onChange={(e)=>setDescription(e.target.value)}  
                                               />
                                            </div>
                                            <div>
                                               <Label htmlFor="role" className="text-sm font-medium flex items-center gap-2">
                                                       <Building2 size={16} /> Role/Department
                                               </Label>
                                               <Input
                                                 id="role"
                                                 type="text"
                                                 placeholder="Enter Job Role" 
                                                 className="h-11"
                                                 value={role}
                                                 onChange={(e)=>setRole(e.target.value)}  
                                               />
                                            </div>
                                        
                                            <div>
                                                <Label htmlFor="salary" className="text-sm font-medium flex items-center gap-2">
                                                        <DollarSign size={16} /> Salary
                                                </Label>
                                                <Input
                                                 id="salary"
                                                 type="number"
                                                 placeholder="Enter salary" 
                                                 className="h-11 cursor-pointer"
                                                 value={salary}
                                                 onChange={(e) => setSalary(e.target.value)}  
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="openings" className="text-sm font-medium flex items-center gap-2">
                                                        <Users size={16} /> Openings
                                                </Label>
                                                <Input
                                                 id="openings"
                                                 type="number"
                                                 placeholder="Eg. 5" 
                                                 className="h-11 cursor-pointer"
                                                 value={openings}
                                                 onChange={(e) => setOpenings(e.target.value)}  
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="location" className="text-sm font-medium flex items-center gap-2">
                                                        <MapPin size={16} /> Location
                                                </Label>
                                                <Input
                                                 id="location"
                                                 type="text"
                                                 placeholder="Enter location" 
                                                 className="h-11 cursor-pointer"
                                                 value={location}
                                                 onChange={(e) => setLocation(e.target.value)}  
                                                />
                                            </div>

                                            <div className="grid md:grid-col-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="job_type" className="text-sm font-medium flex items-center gap-1">
                                                         <Clock size={16} /> Job Type
                                                    </Label>
                                                    <Select value={jobType} onValueChange={setJobType}>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select job type" />
                                                        </SelectTrigger>

                                                        <SelectContent>
                                                            <SelectItem value="Full-time">
                                                                Full-time
                                                            </SelectItem>
                                                            <SelectItem value="Part-time">
                                                                Part-time
                                                            </SelectItem>
                                                            <SelectItem value="Contract">
                                                                Contract
                                                            </SelectItem>
                                                            <SelectItem value="Internship">
                                                                Internship
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="work_location" className="text-sm font-medium flex items-center gap-1">
                                                         <Laptop size={16} /> Work Location
                                                    </Label>
                                                    <Select value={workLocation} onValueChange={setWorkLocation}>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select Work Location" />
                                                        </SelectTrigger>

                                                        <SelectContent>
                                                            <SelectItem value="On-site">
                                                                On-site
                                                            </SelectItem>
                                                            <SelectItem value="Remote">
                                                                Remote
                                                            </SelectItem>
                                                            <SelectItem value="Hybrid">
                                                                Hybrid
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                         </div>
                                         <DialogFooter>
                                            <DialogClose asChild>
                                                <Button ref={addModalRef} variant={"outline"} >Cancel</Button>
                                            </DialogClose>
                                            <Button className="gap-2" disabled={btnLoading} onClick={addJobHandler}>
                                                { btnLoading ? "Posting job..." : "Post Job"  }
                                            </Button>
                                         </DialogFooter>
                                    </DialogContent>
                                </>
                            }
                        </Card>
                    </Dialog>

                </div>
            }
        </div>
    )
}

export default CompanyPage;