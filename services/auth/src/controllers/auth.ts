import { TryCatch } from "../utils/TryCatch.js";
import ErrorHandler  from "../utils/errorHandler.js";
import { sql } from "../utils/db.js";
import axios from 'axios';
import getBuffer from "../utils/buffer.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { forgotPasswordTemplate } from '../utils/templete.js';
import { publishToTopic } from "../producer.js";
import { redisClient } from "../index.js";
import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

export const registerUser = TryCatch(async(req,res,next)=>{
   
    const { name,email,password,phoneNumber,role,bio } = req.body;


    if(!name || !email || !password || !phoneNumber || !role)
    {
        throw new ErrorHandler(400,"Please fill all details");
    }

    const existingUsers = 
            await sql`SELECT user_id FROM users WHERE email = ${email}`;

    if( existingUsers?.length > 0){
        throw new ErrorHandler(409,"User with this email already exists");
    }

    const hashPassword = await bcrypt.hash(password,10);

    let registeredUser;

    if(role === "recruiter")
    {
       const user = 
         await sql`INSERT INTO users (name, email, password, phone_number, role) 
         VALUES (${name},${email},${hashPassword},${phoneNumber},${role}) RETURNING
         user_id, name,email, phone_number, role,created_at`;
        
        registeredUser = user;
    }else if(role==="jobseeker"){

        const file = req.file;

        if(!file){
            throw new ErrorHandler(400,"Resume file is required for jobseekers.");
         }

        const fileBuffer = getBuffer(file);
         
        if(!fileBuffer || !fileBuffer.content)
        {
            throw new ErrorHandler(500,"Failed to generate buffer.");
        }

         const { data } = await axios.post(
            `${process.env.UPLOAD_SERVICE}/api/utils/upload`,
            { buffer: fileBuffer.content }
         );

        const user = 
            await sql`INSERT INTO users (name, email, password, phone_number, role,bio,resume, resume_public_id) 
            VALUES (${name},${email},${hashPassword},${phoneNumber},${role}, ${bio},${data.url},${data.public_id}) RETURNING
            user_id, name,email, phone_number, role,bio,resume,created_at`;

            registeredUser = user;
    }

    console.log(registeredUser);

    const token = jwt.sign(
                    { id : registeredUser?.[0]?.user_id },
                    process.env.JWT_SECRET as string,
                    {
                     expiresIn:"15d",
                    }
                );

    res.json({
        message:"User Registered.",
        registeredUser,
        token
    });
  
});


export const loginUser = TryCatch(

    async(req,res,next)=>{
       
        const { email, password } = req.body;

        if(!email || !password){
            throw new ErrorHandler(400,"Please fill all details.");
        }

        const user = await sql`
        SELECT u.user_id, u.name, u.email,u.password, u.phone_number, u.role, u.bio,
        u.resume, u.profile_pic, u.subscription, ARRAY_AGG(s.name) FILTER (WHERE s.name IS NOT NULL) as skills
        FROM users u LEFT JOIN user_skills us ON u.user_id = us.user_id 
        LEFT JOIN skills s ON us.skill_id = s.skill_id
        WHERE u.email = ${email} GROUP BY u.user_id;
        `

        if(user.length === 0)
        {
            throw new ErrorHandler(400,"Invalid credentials");
        }

        const userObject = user[0];

        const matchPassword = await bcrypt.compare(password,userObject.password);

        if(!matchPassword)
        {
            throw new ErrorHandler(400,"Invalid credentials");
        }

        userObject.skills = userObject.skills || [];

        delete userObject.password;
        
        const token = jwt.sign(
                    { id : userObject?.user_id },
                    process.env.JWT_SECRET as string,
                    {
                     expiresIn:"15d",
                    }
                );

        res.json({
            message:"User Logged in.",
            userObject,
            token
        });
});


export const forgotPassword = TryCatch( async(req,res,next) =>{
    const { email } = req.body;

    if(!email){
        throw new ErrorHandler(400,"email is required.");
    }

    const users =
        await sql`SELECT user_id, email FROM users WHERE email =${email} `;

    
    if(users.length === 0)
    {
        return res.json({
            message:"If that email exists, we have sent a reset link",
        })
    }
    
    const user = users[0];

    const resetToken = jwt.sign(
        {
        email:user.email,
        type:"reset"
        },
        process.env.JWT_SECRET as string,
        { expiresIn: "15m" }
    );


    const resetLink = `${process.env.FRONTEND_URL}/reset/${resetToken}`;


    await redisClient.set(`forgot:${email}`,resetToken,{
        EX:900,
    });


    const message = {
        to:email,
        subject:"Reset your password - InternHire",
        html: forgotPasswordTemplate(resetLink)
    };

    publishToTopic("send-mail",message).catch((err)=>{
        console.error("Failed to send message:",err);
    });

    res.json({
        message:"If that email exists, we have sent a reset link.",
    });
} );

export const resetPassword = TryCatch(async(req,res,next)=>{
     const { token } = req.params;
     const { password } = req.body;

     let decoded:any;
        const secret = process.env.JWT_SECRET as string;


     try{
       decoded = jwt.verify(token,secret);
     }catch(error)
     {
        throw new ErrorHandler(400,"Token Expired.");
     }

     if(decoded.type != "reset")
     {
         throw new ErrorHandler(400,"Invalid token type");
     }

     const email =decoded.email

     const storedToken = await redisClient.get(`forgot:${email}`);

     if(!storedToken || storedToken !== token)
     {
        throw new ErrorHandler(400,"token has been expired.");
     }

     const users = await sql`SELECT user_id FROM users WHERE email = ${email}`;

     if(users.length === 0)
     {
        throw new ErrorHandler(404,"User not found.");
     }

     const user =users[0];

     const hashPassword = await bcrypt.hash(password, 10);

     await sql`UPDATE users SET  password =${hashPassword} WHERE user_id = ${user.user_id} `;

     await redisClient.del(`forgot:${email}`);

     res.json({
        message:"Password changed successfully."
     });
});


export const sendOtp = TryCatch(async(req,res,next)=>{

    try {
        
    const { email } = req.body;

    if(!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const otp = Math.floor(100000 + Math.random() * 90000).toString();
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    const expiresAt = new Date(Date.now() + 5*60*1000);

    await sql`
        DELETE FROM otps WHERE email = ${email};
    `;

    await sql`
        INSERT INTO otps (email,otp_hash, expires_at)
        VALUES (${email},${otpHash},${expiresAt});
    `;

    await publishToTopic("otp-send-mail",{
        to:email,
        html:`
            <h2>Email Verification</h2>
            <p>Your OTP is <b>${otp}</b></p>
            <p>Valid for 5 minutes</p>
        `,
    });

    return res.json({ message:"OTP sent successfully"});
    }catch(error)
    {
        console.error("Send OTP error:",error);
        return res.status(500).json({ message: "Failed to send OTP" });
    }
});

export const verifyOtp = TryCatch(async(req,res,next)=>{
    try {
        const { email, otp } = req.body;

        if(!email || !otp){
            return res.status(400).json({ message : "Email and OTP are required."});
        }

        let typedRows = await sql`
           DELETE FROM otps 
           WHERE email = ${email}
           AND expires_at > NOW()
           RETURNING otp_hash;
        `;

        const rows = typedRows as Array<{otp_hash:string}>;

        if(rows.length === 0)
        {
            return res.status(400).json({ message: "OTP expired." });
        }

        const hash = crypto.createHash("sha256").update(otp).digest("hex");

        if(hash !== rows[0].otp_hash){
            return res.status(400).json({ message:"Invalid OTP" });
        }

        await sql`DELETE FROM otps WHERE email= ${email}`;

        return res.json({ message: "Email verified." });

    }catch(error:any)
    {
        console.error("Verify OTP error:", error);
        return res.status(500).json({ message: "Internal server error. "});
    }
});
