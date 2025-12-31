"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const routes_js_1 = __importDefault(require("./routes.js"));
const cloudinary_1 = require("cloudinary");
const consumer_js_1 = require("./consumer.js");
dotenv_1.default.config();
(0, consumer_js_1.startSendMailConsumer)();
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET
});
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: "50mb" }));
app.use(express_1.default.urlencoded({ limit: "50mb", extended: true }));
app.use("/api/utils", routes_js_1.default);
app.listen(process.env.PORT, () => {
    console.log(`Utils Service is running on http://localhost:${process.env.PORT}`);
});
