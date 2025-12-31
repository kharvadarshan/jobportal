import express from 'express';
import { isAuth } from '../middleware/auth';
import { myProfile } from '../controllers/user';

const router = express.Router();

router.get("/me",isAuth,myProfile);


export default router;
