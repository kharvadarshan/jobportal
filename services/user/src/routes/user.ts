import express from 'express';
import { isAuth } from '../middleware/auth';
import { getUserProfile, myProfile, updateUserProfile, updateProfilePic } from '../controllers/user';
import uploadFile from "../middleware/multer.js";

const router = express.Router();

router.get("/me",isAuth,myProfile);
router.get("/:userId",isAuth,getUserProfile);
router.put("/update/profile",isAuth,updateUserProfile);
router.put("/update/pic",isAuth,uploadFile, updateProfilePic);


export default router;
