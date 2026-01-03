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
    updateApplication
 } from "../controllers/job.js";
import uploadFile from "../middleware/multer.js";

const router = express.Router();

router.post("/company/new",isAuth, uploadFile, createCompany);
router.delete("/company/:companyId",isAuth,deleteCompany);
router.post("/new",isAuth,createJob);
router.put("/:jobId",isAuth,updateJob);
router.get("/company/all",isAuth,getAllCompany);
router.get("/company/:id",isAuth,getCompanyDetails);
router.get("/all",isAuth,getAllActiveJobs);
router.get("/application/:jobId",isAuth,getAllapplicationForJob);
router.put("/application/update/:id",isAuth,updateApplication);

export default router;
