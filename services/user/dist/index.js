"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const user_js_1 = __importDefault(require("./routes/user.js"));
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use("/api/user", user_js_1.default);
app.listen(process.env.PORT, () => {
    console.log(`User service is listening on http://localhost:${process.env.PORT}`);
});
