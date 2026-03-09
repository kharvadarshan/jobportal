"use client";
import { useEffect, useState } from "react";

declare global {
    interface Window {
        Razorpay?: any;
    }
}

const useRazorpay = () => {

    const [loaded, setLoaded] = useState(false);

    useEffect(()=>{

        if(typeof window==="undefined") return;

        if(window.Razorpay){
            setLoaded(true);
            return ;
        }

        const existing = document.querySelector(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
        );

        if(existing){
            existing.addEventListener("load",()=>setLoaded(true));
            return;
        }

        
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;
            script.setAttribute("data-type","script");
            script.onload = () => setLoaded(true);
            script.onerror= () => console.error("Failed to load Razorpay script");
            document.body.appendChild(script);


    },[]);

    return loaded;
};

export default useRazorpay;

