import express from "express";
import { isAuth } from "../middleware/auth.js";
import { 
    createCompany, 
    deleteCompany,
    createJob, 
    updateJob,
    getAllCompany,
    getCompanyDetails,
    getAllActiveJobs,
    getAllapplicationForJob,
    updateApplication,
    getJobSingleDetails
 } from "../controllers/job.js";
import uploadFile from "../middleware/multer.js";

const router = express.Router();

router.post("/company/new",isAuth, uploadFile, createCompany);
router.delete("/company/:companyId",isAuth,deleteCompany);
router.post("/new",isAuth,createJob);
router.get("/all",isAuth,getAllActiveJobs);
router.put("/:id",isAuth,updateJob);
router.get("/:jobId",getJobSingleDetails);
router.get("/company/all",isAuth, getAllCompany);
router.get("/company/:id",getCompanyDetails);

router.get("/application/:jobId",isAuth,getAllapplicationForJob);
router.put("/application/update/:id",isAuth,updateApplication);

export default router;
