import { NextFunction ,Response} from "express";
import  jwt, { JwtPayload } from 'jsonwebtoken';
import { Request } from "express";
import { sql } from "../utils/db.js";
import dotenv from "dotenv";

dotenv.config();

interface User{
    user_id:number;
    name: string;
    email:string;
    phone_number:string;
    role:"jobseeker" | "recruiter";
    bio: string | null;
    resume:string | null;
    resume_public_id: string | null;
    profile_pic: string | null;
    profile_pic_public_id: string | null;
    skills:string[];
    subscription: string | null;
};

export interface AuthenticatedRequest extends Request{
    user?:User
}




export const isAuth = async(
    req:AuthenticatedRequest,
    res:Response,
    next:NextFunction
): Promise<void>=> {

    try{
            const authHeader = req.headers.authorization;
            console.log(authHeader);
            console.log("hii-1");


            if(!authHeader || !authHeader.startsWith("Bearer ")){
                res.status(401).json({
                    message:"Authorization header is missing or invalid.",
                });

                return;
            }

            console.log("hii-2");


            const token = authHeader.split(" ")[1];
            console.log("hii-3");

            const decodedPayload = jwt.verify(
                token,
                process.env.JWT_SECRET as string
            ) as JwtPayload;

                        


            if(!decodedPayload || !decodedPayload.id){
                res.status(401).json({
                    message:"Invalid Token.",
                });
                return;
            };

                        console.log("hii-4");


            const users = 
                await sql`
                    SELECT u.user_id, u.name, u.email, u.phone_number, u.role,
                    u.bio, u.resume, u.resume_public_id, u.profile_pic, u.profile_pic_public_id,
                    u.subscription, ARRAY_AGG(s.name) FILTER (WHERE s.name IS NOT NULL) as skills
                    FROM users u LEFT JOIN user_skills us ON u.user_id = us.user_id
                    LEFT JOIN skills s ON us.skill_id = s.skill_id
                    WHERE u.user_id = ${decodedPayload.id}
                    GROUP BY u.user_id;
                `;
            if(users.length === 0)
            {
                res.status(401).json({
                    message:"User associated with this token no longer exists.",
                });
                return;
            };

                        console.log("hii-5");


            const user = users[0] as User;

            user.skills = user.skills || [];

            req.user = user;

                        console.log("hii-6");


            next();

    }catch(error)
    {
        res.status(401).json({
            message:"Authentication Failed."
        })
    }
} 