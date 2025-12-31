"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const user_1 = require("../controllers/user");
const multer_js_1 = __importDefault(require("../middleware/multer.js"));
const router = express_1.default.Router();
router.get("/me", auth_1.isAuth, user_1.myProfile);
router.get("/:userId", auth_1.isAuth, user_1.getUserProfile);
router.put("/update/profile", auth_1.isAuth, user_1.updateUserProfile);
router.put("/update/pic", auth_1.isAuth, multer_js_1.default, user_1.updateProfilePic);
exports.default = router;
