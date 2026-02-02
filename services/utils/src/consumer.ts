import { Kafka } from 'kafkajs';
import nodemailer from 'nodemailer';
import dotenv from "dotenv";

dotenv.config();

export const startSendMailConsumer = async()=>{
    try{
        
        const kafka = new Kafka({
            clientId:"mail-service",
            brokers:[process.env.KAFKA_BROKER || "localhost:9092"]
        });

        const consumer = kafka.consumer({groupId: "mail-service-group" });

        await consumer.connect();

        const topicName = "send-mail";

        await consumer.subscribe({ topic: topicName, fromBeginning: false });
        await consumer.subscribe({ topic: "otp-send-mail", fromBeginning: false });

        console.log("✅ Mail service consumer started, listening for sending mail.");

        await consumer.run({
            eachMessage: async({ topic, partition, message }) =>{
                try {

                    const { to, subject, html } = JSON.parse(
                        message.value?.toString() || "{}"
                    );
                    
                    const transporter = nodemailer.createTransport({
                        service:"gmail",
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASS,
                        }
                    });

                    if(topic === "otp-send-mail")
                    {
                        await transporter.sendMail({
                           from: "InternHire <no-reply>",
                           to,
                           subject,
                           html,
                        });
                        console.log(`OTP mail sent to ${to}`);
                    }

                    if(topic === "send-mail"){
                        await transporter.sendMail({
                            from: "InternHire <no-reply>",
                            to,
                            subject,
                            html,
                        });
                        console.log(`Mail has been sent to ${to}`);
                    }
                }catch(error){
                     console.log("Failed to send mail",error);
                }
            }
        });
    
    }catch(error)
    {
        console.log("Failed to start kafka consumer",error);
    }
}
