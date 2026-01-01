import express from 'express';
import { isAuth } from '../middleware/auth';
import { getUserProfile, myProfile, updateUserProfile, updateProfilePic, updateResume, addSkillToUser, deleteSkillFromUser } from '../controllers/user';
import uploadFile from "../middleware/multer.js";

const router = express.Router();

router.get("/me",isAuth,myProfile);
router.get("/:userId",isAuth,getUserProfile);
router.put("/update/profile",isAuth,updateUserProfile);
router.put("/update/pic",isAuth,uploadFile,updateProfilePic);
router.put("/update/resume",isAuth,uploadFile,updateResume);
router.post("/skill/add",isAuth,addSkillToUser);
router.delete("/skill/delete",isAuth,deleteSkillFromUser);

export default router;
