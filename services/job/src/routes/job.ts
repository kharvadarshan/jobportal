import express from "express";
import { isAuth } from "../middleware/auth.js";
import { createCompany, deleteCompany,createJob, updateJob } from "../controllers/job.js";
import uploadFile from "../middleware/multer.js";

const router = express.Router();

router.post("/company/new",isAuth, uploadFile, createCompany);
router.delete("/company/:companyId",isAuth,deleteCompany);
router.post("/new",isAuth,createJob);
router.put("/:jobId",isAuth,updateJob);


export default router;
