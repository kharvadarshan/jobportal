"use client";
import React,{ useState, useEffect } from 'react'
import { useAppData } from '@/context/AppContext'
import { useRouter } from 'next/navigation'
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label"
import { Mail ,Lock , ArrowRight, Briefcase, ArrowLeft, Shield } from "lucide-react"
import { toast } from "react-hot-toast"
import { Input } from "@/components/ui/input"
import Cookies from 'js-cookie'
import  Link  from "next/link"
import axios from 'axios'
import { AUTH_SERVICE } from '@/context/AppContext';
import Loading from "@/components/loading"
import { FormEvent } from 'react';

const RegisterPage = () => {
     const [name, setName] = useState("");
     const [role,setRole] = useState("");
     const [phoneNumber, setPhoneNumber] = useState("");
     const [bio, setBio] = useState("");
     const [resume, setResume] = useState<File | null>(null);
     const [email,setEmail] = useState("");
     const [password,setPassword] = useState("");
     const [btnLoading, setBtnLoading] = useState(false);

     const [showOtpVerification, setShowOtpVerification] = useState(false);
     const [otp, setOtp] = useState(["","","","","",""]);
     const [otpLoading, setOtpLoading] = useState(false);
     const [resendTimer, setResendTimer] = useState(60);
     const [canResend, setCanResend] = useState(false);
     const router = useRouter();
     const { isAuth, setUser, loading, setIsAuth } = useAppData();

     

   

    const handleOtpChange = (index:number, value: string) => {
      if(value.length > 1) return;

      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if(value && index < 5){
        const nextInput = document.getElementById(`otp-${index+1}`);
        nextInput?.focus();
      }

    }

    const handleOtpKeyDown = (index:number, e:React.KeyboardEvent<HTMLInputElement>) => {
      if(e.key === 'Backspace' && !otp[index] && index>0){
        const prevInput = document.getElementById(`otp-${index-1}`);
        prevInput?.focus();
      }
    }

    const handleOtpPaste = (e:React.ClipboardEvent) => {
       e.preventDefault();
       const pastedData = e.clipboardData.getData('text').slice(0,6);
       const newOtp = [...otp];

       for(let i=0; i< pastedData.length;i++)
       {
         if(i<6)
         {
           newOtp[i] = pastedData[i];
         }
       }
       setOtp(newOtp);
    };

    useEffect(()=>{
      if(showOtpVerification && resendTimer > 0) {
        const timer = setTimeout(()=> setResendTimer(resendTimer-1),1000);
        return ()=> clearTimeout(timer);
      }else if(resendTimer === 0){
        setCanResend(true);
      }
    },[showOtpVerification, resendTimer]);

    useEffect(()=>{
      if(isAuth && !loading){
          router.push("/");
      }
   },[isAuth, loading, router]);




    const submitHandler = async(e:FormEvent<HTMLFormElement>)=>{
        e.preventDefault();

        setBtnLoading(true);

        try {
            const { data } = await axios.post(`${AUTH_SERVICE}/api/auth/send-otp`,{ email });

            toast.success(data?.message || "OTP sent to your email!");

            setShowOtpVerification(true);
            setResendTimer(60);
            setCanResend(false);

        }catch(error:any){
          toast.error(error?.response?.data?.message || "Failed to send OTP");
        }finally {
          setBtnLoading(false);
        }
    }

    const verifyOtpHandler = async(e:FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const otpCode = otp.join("");

      if(otpCode.length !== 6){
        toast.error("Please enter a valid 6-digit OTP");
        return ;
      }

      setOtpLoading(true);
      try{
        await axios.post(`${AUTH_SERVICE}/api/auth/verify-otp`,{
          email,
          otp:otpCode
        });

        toast.success("Email verified successfully!");

        const formData = new FormData();

        formData.append("role",role);
        formData.append("name",name);
        formData.append("email",email);
        formData.append("password",password);
        formData.append("phoneNumber", phoneNumber);

        if(role=== "jobseeker"){
           formData.append("bio",bio);
           if(resume){
             formData.append("file", resume);
           }
        }

        const { data } = await axios.post(`${AUTH_SERVICE}/api/auth/register`,formData);

        toast.success(data?.message || "Registration successful!");

        Cookies.set("token",data?.token,{
          expires:15,
          secure: true,
          path:"/"
        });

        setUser(data?.registeredUser);
        setIsAuth(true);
      }catch(error: any){
        toast.error(error?.response?.data?.message || "Verification failed");
      }finally {
        setOtpLoading(false);
      }
    }
        


    const resendOtpHandler = async() => {
      if(!canResend) return;

      try {
          const { data } = await axios.post(`${AUTH_SERVICE}/api/auth/send-otp`,{ email });
          toast.success(data?.message || "OTP resent successfully!");
          setResendTimer(60);
          setCanResend(false);
          setOtp(["","","","","",""]);
      }catch(error: any){
        toast.error(error?.response?.data?.message || "Failed to resend OTP");
      }
    }

    if(loading) return <Loading/>;

    if(showOtpVerification){
      return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="w-full max-w-md">
              <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl mb-6 shadow-lg"> 
                      <Shield className="w-10 h-10 text-blue-600" />
                  </div>
                  <h1 className="text-3xl font-bold mb-3 text-slate-900">
                     Verify Your Email
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed">
                     We've sent a 6-digit verification code to<br/>
                     <span className="font-semibold text-slate-800">{email}</span>
                  </p>
              </div>
              
              <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-200">
                 <form onSubmit={verifyOtpHandler} className="space-y-7">
                      <div className="space-y-4">
                         <Label className="text-sm font-semibold text-slate-700 block" >
                           Enter Verification Code
                         </Label>
                         <div className="flex justify-center gap-3">
                              {otp.map((digit,index)=>(
                                <Input
                                  key={index}
                                  id={`otp-${index}`}
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={1}
                                  value={digit}
                                  onChange={(e)=> handleOtpChange(index,e.target.value)}
                                  onKeyDown = {(e)=> handleOtpKeyDown(index,e)}
                                  onPaste={index === 0 ? handleOtpPaste : undefined}
                                  className="w-14 h-16 text-center text-2xl font-bold border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all duration-200 hover:border-slate-400"
                                  required
                                />
                              ))}
                         </div>
                      </div>

                      <Button 
                        type="submit" 
                        disabled={otpLoading || otp.some(d => !d)} 
                        className="w-full h-12 text-base font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          { otpLoading ? (
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Verifying...
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-2">
                              Verify Email
                              <ArrowRight size={18} />
                            </div>
                          )}
                      </Button>

                      <div className="text-center space-y-3 pt-2" >
                         <p className="text-sm text-slate-600">
                            Didn't receive the code?
                         </p>
                         {canResend ? (
                            <button 
                              onClick={resendOtpHandler} 
                              type="button" 
                              className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors duration-200"
                            >
                                Resend Code
                            </button>
                         ):(
                            <p className="text-sm font-medium text-slate-500">
                               Resend code in <span className="text-blue-600 font-bold">{resendTimer}s</span>
                            </p>
                         )}
                      </div>

                      <button
                        type="button"
                        onClick={()=>{
                          setShowOtpVerification(false);
                          setOtp(["","","","","",""]);
                        }}
                        className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 py-3 rounded-lg transition-all duration-200"
                      >
                        <ArrowLeft size={16} /> 
                        <span>Back to registration</span>
                      </button>
                 </form>
              </div>

              <p className="text-center text-xs text-slate-500 mt-6">
                Your code will expire in 10 minutes
              </p>
            </div>
        </div>
      )
    }
     
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-2">
                    Join InternHire
                </h1>
                <p className="text-sm opacity-70">Sign in to continue your journey</p>
            </div>
            <div className="border border-gray-400 rounded-2xl p-8 shadow-lg backdrop-blur-sm">
                <form onSubmit={submitHandler}  className="space-y-5" >
                    <div className="space-y-2">
                        <Label htmlFor="role" className="text-sm font-medium" >I want to</Label>
                        <div className="relative">
                            <Briefcase className="icon-style" />
                            <select 
                              id="role" 
                              value={role} 
                              onChange={ (e)=> setRole(e.target.value)}
                              className="w-full h-11 p1-10 pr-4 border-2 border-gray-300 rounded-md bg-transparent"
                              required
                              >
                               <option value="">Select your role</option>
                               <option value="jobseeker">Find a Job</option>
                               <option value="recruiter">Hire Talent</option>
                              </select>
                        </div>
                    </div>


                  {
                    role && 
                    <div className="space-y-5 animate-in fade-in duration-300">
                         <div className="space-y-2">
                          <Label htmlFor="name" className="text-sm font-medium" >Full Name</Label>
                          <div className="relative">
                            <Mail className="icon-style" />
                            <Input
                              id="name"
                              type="text"
                              placeholder="John Doe"
                              value={name}
                              onChange={(e)=> setName(e.target.value)}
                              required
                              className="pl-10 h-11"
                            />
                           </div>
                         </div>
                         <div className="space-y-2">
                          <Label htmlFor="email" className="text-sm font-medium" >Email Address</Label>
                          <div className="relative">
                            <Mail className="icon-style" />
                            <Input
                              id="email"
                              type="email"
                              placeholder="you@example.com"
                              value={email}
                              onChange={(e)=> setEmail(e.target.value)}
                              required
                              className="pl-10 h-11"
                            />
                           </div>
                         </div>
                         <div className="space-y-2">
                             <Label htmlFor="password" className="text-sm font-medium" >Password</Label>
                             <div className="relative">
                                 <Lock className="icon-style" />
                                 <Input
                                   id="password"
                                   type="password"
                                   placeholder="********"
                                   value={password}
                                   onChange={(e)=> setPassword(e.target.value)}
                                   required
                                   className="pl-10 h-11"
                                 />
                             </div>
                         </div>
                         <div className="space-y-2">
                          <Label htmlFor="phone" className="text-sm font-medium" >Phone Number</Label>
                          <div className="relative">
                            <Mail className="icon-style" />
                            <Input
                              id="phone"
                              type="tel"
                              placeholder="+91 1234567890"
                              value={phoneNumber}
                              onChange={(e)=> setPhoneNumber(e.target.value)}
                              required
                              className="pl-10 h-11"
                            />
                           </div>
                         </div>

                         {
                            role === "jobseeker" ? 
                            <div className="space-y-5 pt-4 border-t border-gray-400">
                                  <div className="space-y-2">
                                       <Label htmlFor="resume" className="text-sm font-medium" >Resume (PDF) </Label>
                                       <div className="relative">
                                         <Mail className="icon-style" />
                                         <Input
                                           id="resume"
                                           type="file"
                                           accept="application/pdf"
                                           onChange={(e)=> {
                                              if(e.target.files && e.target.files[0])
                                              {
                                                 setResume(e.target.files[0])
                                              }
                                            }}
                                           className="h-11 cursor-pointer"
                                         />
                                       </div>
                                  </div>

                                  <div className="space-y-2">
                                      <Label htmlFor="bio" className="text-sm font-medium" >Bio</Label>
                                      <div className="relative">
                                        <Mail className="icon-style" />
                                        <Input
                                          id="bio"
                                          type="text"
                                          placeholder="Tell us about yourself..."
                                          value={bio}
                                          onChange={(e)=> setBio(e.target.value)}
                                          required
                                          className="pl-10 h-11"
                                        />
                                      </div>
                                  </div>

                                  <Button disabled={btnLoading} className="w-full">
                                     { btnLoading? "Please wait..." : "Register" }
                                            <ArrowRight size={18} />
                                  </Button>
                            </div> 
                            :
                                <Button disabled={btnLoading} className="w-full" > 
                                     { btnLoading ? "Signing in..." : "Sign In" }
                                    <ArrowRight size={18}/>
                                </Button>
                         }
                    
                    </div>
                  }



                    <div className="flex items-center justify-end">
                        <Link href={"/forgot"} className="text-sm text-blue-500 hover:underline transition-all" >
                             Forgot Password
                        </Link>
                    </div>

                    
                </form>

                <div className="mt-6 pt-6 border-t border-gray-400">
                    <p className="text-center text-sm">
                        Already have an account{" "}
                        <Link
                        href={"/login"}
                        className="text-blue-500 font-medium hover:underline transition-all">
                            Login?
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    </div>
  );
};

export default RegisterPage;


// "use client";
// import React,{ useState, useEffect } from 'react'
// import { useAppData } from '@/context/AppContext'
// import { useRouter } from 'next/navigation'
// import { redirect } from "next/navigation"
// import { Button } from "@/components/ui/button";
// import { Label } from "@/components/ui/label"
// import { Mail ,Lock , ArrowRight, Briefcase, ArrowLeft, Shield } from "lucide-react"
// import { toast } from "react-hot-toast"
// import { Input } from "@/components/ui/input"
// import Cookies from 'js-cookie'
// import  Link  from "next/link"
// import axios from 'axios'
// import { AUTH_SERVICE } from '@/context/AppContext';
// import Loading from "@/components/loading"
// import { FormEvent } from 'react';

// const RegisterPage = () => {
//      const [name, setName] = useState("");
//      const [role,setRole] = useState("");
//      const [phoneNumber, setPhoneNumber] = useState("");
//      const [bio, setBio] = useState("");
//      const [resume, setResume] = useState<File | null>(null);
//      const [email,setEmail] = useState("");
//      const [password,setPassword] = useState("");
//      const [btnLoading, setBtnLoading] = useState(false);

//      const [showOtpVerification, setShowOtpVerification] = useState(false);
//      const [otp, setOtp] = useState(["","","","","",""]);
//      const [otpLoading, setOtpLoading] = useState(false);
//      const [resendTimer, setResendTimer] = useState(60);
//      const [canResend, setCanResend] = useState(false);
//      const router = useRouter();
//      const { isAuth, setUser, loading, setIsAuth } = useAppData();

     

   

//     const handleOtpChange = (index:number, value: string) => {
//       if(value.length > 1) return;

//       const newOtp = [...otp];
//       newOtp[index] = value;
//       setOtp(newOtp);

//       if(value && index < 5){
//         const nextInput = document.getElementById(`otp-${index+1}`);
//         nextInput?.focus();
//       }

//     }

//     const handleOtpKeyDown = (index:number, e:React.KeyboardEvent<HTMLInputElement>) => {
//       if(e.key === 'Backspace' && !otp[index] && index>0){
//         const prevInput = document.getElementById(`otp-${index-1}`);
//         prevInput?.focus();
//       }
//     }

//     const handleOtpPaste = (e:React.ClipboardEvent) => {
//        e.preventDefault();
//        const pastedData = e.clipboardData.getData('text').slice(0,6);
//        const newOtp = [...otp];

//        for(let i=0; i< pastedData.length;i++)
//        {
//          if(i<6)
//          {
//            newOtp[i] = pastedData[i];
//          }
//        }
//        setOtp(newOtp);
//     };

//     useEffect(()=>{
//       if(showOtpVerification && resendTimer > 0) {
//         const timer = setTimeout(()=> setResendTimer(resendTimer-1),1000);
//         return ()=> clearTimeout(timer);
//       }else if(resendTimer === 0){
//         setCanResend(true);
//       }
//     },[showOtpVerification, resendTimer]);

//     useEffect(()=>{
//       if(isAuth && !loading){
//           router.push("/");
//       }
//    },[isAuth, loading, router]);




//     const submitHandler = async(e:FormEvent<HTMLFormElement>)=>{
//         e.preventDefault();

//         setBtnLoading(true);

//         try {
//             const { data } = await axios.post(`${AUTH_SERVICE}/api/auth/send-otp`,{ email });

//             toast.success(data?.message || "OTP sent to your email!");

//             setShowOtpVerification(true);
//             setResendTimer(60);
//             setCanResend(false);

//         }catch(error:any){
//           toast.error(error?.response?.data?.message || "Failed to send OTP");
//         }finally {
//           setBtnLoading(false);
//         }
//     }

//     const verifyOtpHandler = async(e:FormEvent<HTMLFormElement>) => {
//       e.preventDefault();

//       const otpCode = otp.join("");

//       if(otpCode.length !== 6){
//         toast.error("Please enter a valid 6-digit OTP");
//         return ;
//       }

//       setOtpLoading(true);
//       try{
//         await axios.post(`${AUTH_SERVICE}/api/auth/verify-otp`,{
//           email,
//           otp:otpCode
//         });

//         toast.success("Email verified successfully!");

//         const formData = new FormData();

//         formData.append("role",role);
//         formData.append("name",name);
//         formData.append("email",email);
//         formData.append("password",password);
//         formData.append("phoneNumber", phoneNumber);

//         if(role=== "jobseeker"){
//            formData.append("bio",bio);
//            if(resume){
//              formData.append("file", resume);
//            }
//         }

//         const { data } = await axios.post(`${AUTH_SERVICE}/api/auth/register`,formData);

//         toast.success(data?.message || "Registration successful!");

//         Cookies.set("token",data?.token,{
//           expires:15,
//           secure: true,
//           path:"/"
//         });

//         setUser(data?.registeredUser);
//         setIsAuth(true);
//       }catch(error: any){
//         toast.error(error?.response?.data?.message || "Verification failed");
//       }finally {
//         setOtpLoading(false);
//       }
//     }
        


//     const resendOtpHandler = async() => {
//       if(!canResend) return;

//       try {
//           const { data } = await axios.post(`${AUTH_SERVICE}/api/auth/send-otp`,{ email });
//           toast.success(data?.message || "OTP resent successfully!");
//           setResendTimer(60);
//           setCanResend(false);
//           setOtp(["","","","","",""]);
//       }catch(error: any){
//         toast.error(error?.response?.data?.message || "Failed to resend OTP");
//       }
//     }

//     if(loading) return <Loading/>;

//     if(showOtpVerification){
//       return (
//         <div className="min-h-screen flex items-center justify-center px-4 py-12">
//             <div className="w-full max-w-md">
//               <div className="text-center mb-8">
//                   <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4"> 
//                       <Shield className="w-8 h-8 text-blue-600" />
//                   </div>
//                   <h1 className="text-4xl font-bold mb-2">
//                      Verify Your Email
//                   </h1>
//                   <p className="text-sm opacity-70">
//                      We have sent a 6-digit code to <span className="font-medium">{email}</span>
//                   </p>
//               </div>
//               <div className="border border-gray-400 rounded-2xl p-8 shadow-lg backdrop-blur-sm">
//                  <form onSubmit={verifyOtpHandler} className="space-y-6">
//                       <div className="space-y-4">
//                          <Label className="text-sm font-medium text-center block" >
//                            Enter OTP Code
//                          </Label>
//                          <div className="flex justify-center gap-2">
//                               {otp.map((digit,index)=>(
//                                 <Input
//                                   key={index}
//                                   id={`otp-${index}`}
//                                   type="text"
//                                   inputMode="numeric"
//                                   maxLength={1}
//                                   value={digit}
//                                   onChange={(e)=> handleOtpChange(index,e.target.value)}
//                                   onKeyDown = {(e)=> handleOtpKeyDown(index,e)}
//                                   onPaste={index === 0 ? handleOtpPaste : undefined}
//                                   className="w-12 h-14 text-center text-xl font-semibold border-2 focus:border-blue-500"
//                                   required
//                                 />
//                               ))}
//                          </div>
//                       </div>
//                       <button type="submit" disabled={otpLoading || otp.some(d => !d)} className="w-full">
//                           { otpLoading ? "Verifying..." : "Verify Email" }
//                           <ArrowRight size={18} />
//                       </button>

//                       <div className="text-center space-y-2" >
//                          <p className="text-sm opacity-70">
//                             Didn't receive the code?
//                          </p>
//                          {canResend ? (
//                             <button onClick={resendOtpHandler} type="button" className="text-sm text-blue-500 font-medium hover:underline" >
//                                 Resend OTP
//                             </button>
//                          ):(

//                             <p className="text-sm font-medium">
//                                Resend in {resendTimer}s
//                             </p>
//                          )}
//                       </div>
//                       <button
//                         type="button"
//                         onClick={()=>{
//                           setShowOtpVerification(false);
//                           setOtp(["","","","","",""]);
//                         }}
//                         className="w-full text-sm text-gray-600 hover:text-gray-800 transition-all"
//                       >
//                         <ArrowLeft /> <span>Back to registration</span>
//                       </button>
//                  </form>
//               </div>
//             </div>
//         </div>
//       )
//     }
     
//   return (
//     <div className="min-h-screen flex items-center justify-center px-4 py-12">
//         <div className="w-full max-w-md">
//             <div className="text-center mb-8">
//                 <h1 className="text-4xl font-bold mb-2">
//                     Join InternHire
//                 </h1>
//                 <p className="text-sm opacity-70">Sign in to continue your journey</p>
//             </div>
//             <div className="border border-gray-400 rounded-2xl p-8 shadow-lg backdrop-blur-sm">
//                 <form onSubmit={submitHandler}  className="space-y-5" >
//                     <div className="space-y-2">
//                         <Label htmlFor="role" className="text-sm font-medium" >I want to</Label>
//                         <div className="relative">
//                             <Briefcase className="icon-style" />
//                             <select 
//                               id="role" 
//                               value={role} 
//                               onChange={ (e)=> setRole(e.target.value)}
//                               className="w-full h-11 p1-10 pr-4 border-2 border-gray-300 rounded-md bg-transparent"
//                               required
//                               >
//                                <option value="">Select your role</option>
//                                <option value="jobseeker">Find a Job</option>
//                                <option value="recruiter">Hire Talent</option>
//                               </select>
//                         </div>
//                     </div>


//                   {
//                     role && 
//                     <div className="space-y-5 animate-in fade-in duration-300">
//                          <div className="space-y-2">
//                           <Label htmlFor="name" className="text-sm font-medium" >Full Name</Label>
//                           <div className="relative">
//                             <Mail className="icon-style" />
//                             <Input
//                               id="name"
//                               type="text"
//                               placeholder="John Doe"
//                               value={name}
//                               onChange={(e)=> setName(e.target.value)}
//                               required
//                               className="pl-10 h-11"
//                             />
//                            </div>
//                          </div>
//                          <div className="space-y-2">
//                           <Label htmlFor="email" className="text-sm font-medium" >Email Address</Label>
//                           <div className="relative">
//                             <Mail className="icon-style" />
//                             <Input
//                               id="email"
//                               type="email"
//                               placeholder="you@example.com"
//                               value={email}
//                               onChange={(e)=> setEmail(e.target.value)}
//                               required
//                               className="pl-10 h-11"
//                             />
//                            </div>
//                          </div>
//                          <div className="space-y-2">
//                              <Label htmlFor="password" className="text-sm font-medium" >Password</Label>
//                              <div className="relative">
//                                  <Lock className="icon-style" />
//                                  <Input
//                                    id="password"
//                                    type="password"
//                                    placeholder="********"
//                                    value={password}
//                                    onChange={(e)=> setPassword(e.target.value)}
//                                    required
//                                    className="pl-10 h-11"
//                                  />
//                              </div>
//                          </div>
//                          <div className="space-y-2">
//                           <Label htmlFor="phone" className="text-sm font-medium" >Phone Number</Label>
//                           <div className="relative">
//                             <Mail className="icon-style" />
//                             <Input
//                               id="phone"
//                               type="tel"
//                               placeholder="+91 1234567890"
//                               value={phoneNumber}
//                               onChange={(e)=> setPhoneNumber(e.target.value)}
//                               required
//                               className="pl-10 h-11"
//                             />
//                            </div>
//                          </div>

//                          {
//                             role === "jobseeker" ? 
//                             <div className="space-y-5 pt-4 border-t border-gray-400">
//                                   <div className="space-y-2">
//                                        <Label htmlFor="resume" className="text-sm font-medium" >Resume (PDF) </Label>
//                                        <div className="relative">
//                                          <Mail className="icon-style" />
//                                          <Input
//                                            id="resume"
//                                            type="file"
//                                            accept="application/pdf"
//                                            onChange={(e)=> {
//                                               if(e.target.files && e.target.files[0])
//                                               {
//                                                  setResume(e.target.files[0])
//                                               }
//                                             }}
//                                            className="h-11 cursor-pointer"
//                                          />
//                                        </div>
//                                   </div>

//                                   <div className="space-y-2">
//                                       <Label htmlFor="bio" className="text-sm font-medium" >Bio</Label>
//                                       <div className="relative">
//                                         <Mail className="icon-style" />
//                                         <Input
//                                           id="bio"
//                                           type="text"
//                                           placeholder="Tell us about yourself..."
//                                           value={bio}
//                                           onChange={(e)=> setBio(e.target.value)}
//                                           required
//                                           className="pl-10 h-11"
//                                         />
//                                       </div>
//                                   </div>

//                                   <Button disabled={btnLoading} className="w-full">
//                                      { btnLoading? "Please wait..." : "Register" }
//                                             <ArrowRight size={18} />
//                                   </Button>
//                             </div> 
//                             :
//                                 <Button disabled={btnLoading} className="w-full" > 
//                                      { btnLoading ? "Signing in..." : "Sign In" }
//                                     <ArrowRight size={18}/>
//                                 </Button>
//                          }
                    
//                     </div>
//                   }



//                     <div className="flex items-center justify-end">
//                         <Link href={"/forgot"} className="text-sm text-blue-500 hover:underline transition-all" >
//                              Forgot Password
//                         </Link>
//                     </div>

                    
//                 </form>

//                 <div className="mt-6 pt-6 border-t border-gray-400">
//                     <p className="text-center text-sm">
//                         Already have an account{" "}
//                         <Link
//                         href={"/login"}
//                         className="text-blue-500 font-medium hover:underline transition-all">
//                             Login?
//                         </Link>
//                     </p>
//                 </div>
//             </div>
//         </div>
//     </div>
//   );
// };

// export default RegisterPage;