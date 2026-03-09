import express from 'express';
import { checkOut, paymentVerification } from '../controller/payment';
import { isAuth } from "../middleware/auth";

const router = express.Router();

router.post("/checkout", isAuth,checkOut );
router.post("/verify",isAuth,paymentVerification);

export default router;