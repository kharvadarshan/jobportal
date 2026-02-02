"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startSendMailConsumer = void 0;
const kafkajs_1 = require("kafkajs");
const nodemailer_1 = __importDefault(require("nodemailer"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const startSendMailConsumer = async () => {
    try {
        const kafka = new kafkajs_1.Kafka({
            clientId: "mail-service",
            brokers: [process.env.KAFKA_BROKER || "localhost:9092"]
        });
        const consumer = kafka.consumer({ groupId: "mail-service-group" });
        await consumer.connect();
        const topicName = "send-mail";
        await consumer.subscribe({ topic: topicName, fromBeginning: false });
        await consumer.subscribe({ topic: "otp-send-mail", fromBeginning: false });
        console.log("✅ Mail service consumer started, listening for sending mail.");
        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                try {
                    const { to, subject, html } = JSON.parse(message.value?.toString() || "{}");
                    const transporter = nodemailer_1.default.createTransport({
                        service: "gmail",
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASS,
                        }
                    });
                    if (topic === "otp-send-mail") {
                        await transporter.sendMail({
                            from: "InternHire <no-reply>",
                            to,
                            subject,
                            html,
                        });
                        console.log(`OTP mail sent to ${to}`);
                    }
                    if (topic === "send-mail") {
                        await transporter.sendMail({
                            from: "InternHire <no-reply>",
                            to,
                            subject,
                            html,
                        });
                        console.log(`Mail has been sent to ${to}`);
                    }
                }
                catch (error) {
                    console.log("Failed to send mail", error);
                }
            }
        });
    }
    catch (error) {
        console.log("Failed to start kafka consumer", error);
    }
};
exports.startSendMailConsumer = startSendMailConsumer;
