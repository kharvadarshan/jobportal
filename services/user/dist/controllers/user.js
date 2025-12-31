"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfilePic = exports.updateUserProfile = exports.getUserProfile = exports.myProfile = void 0;
const TryCatch_js_1 = require("../utils/TryCatch.js");
const errorHandler_js_1 = __importDefault(require("../utils/errorHandler.js"));
const db_js_1 = require("../utils/db.js");
const axios_1 = __importDefault(require("axios"));
const buffer_js_1 = __importDefault(require("../utils/buffer.js"));
exports.myProfile = (0, TryCatch_js_1.TryCatch)(async (req, res, next) => {
    const user = req.user;
    res.json(user);
});
exports.getUserProfile = (0, TryCatch_js_1.TryCatch)(async (req, res, next) => {
    const { userId } = req.params;
    const users = await (0, db_js_1.sql) `
                SELECT u.user_id, u.name, u.email, u.phone_number, u.role,
                u.bio, u.resume, u.resume_public_id, u.profile_pic, u.profile_pic_public_id,
                u.subscription, ARRAY_AGG(s.name) FILTER (WHERE s.name IS NOT NULL) as skills
                FROM users u LEFT JOIN user_skills us ON u.user_id = us.user_id
                LEFT JOIN skills s ON us.skill_id = s.skill_id
                WHERE u.user_id = ${userId}
                GROUP BY u.user_id;
           `;
    if (users.length === 0) {
        throw new errorHandler_js_1.default(404, "User not found.");
    }
    ;
    const user = users[0];
    user.skills = user.skills || [];
    res.json(user);
});
exports.updateUserProfile = (0, TryCatch_js_1.TryCatch)(async (req, res) => {
    const user = req.user;
    if (!user) {
        throw new errorHandler_js_1.default(401, "Authentication required.");
    }
    const { name, phoneNumber, bio } = req.body;
    const newName = name || user.name;
    const newPhoneNumber = phoneNumber || user.phone_number;
    const newBio = bio || user.bio;
    const updateUser = await (0, db_js_1.sql) `
                UPDATE users SET name=${newName}, phone_number = ${newPhoneNumber}, bio=${newBio}
                WHERE user_id = ${user.user_id}
                RETURNING user_id,name,email, phone_number, bio
        `;
    res.json({
        message: "Profile Updated successfully.",
        updateUser,
    });
});
exports.updateProfilePic = (0, TryCatch_js_1.TryCatch)(async (req, res) => {
    const user = req.user;
    if (!user) {
        throw new errorHandler_js_1.default(401, "Authentication required.");
    }
    const file = req.file;
    if (!file) {
        throw new errorHandler_js_1.default(400, "No image file provided.");
    }
    const oldPublicId = user.profile_pic_public_id;
    const fileBuffer = (0, buffer_js_1.default)(file);
    if (!fileBuffer || !fileBuffer.content) {
        throw new errorHandler_js_1.default(500, "Failed to generate buffer.");
    }
    const { data: uploadResult } = await axios_1.default.post(`${process.env.UPLOAD_SERVICE}/api/utils/upload`, {
        buffer: fileBuffer.content,
        public_id: oldPublicId,
    });
    const updateUser = await (0, db_js_1.sql) `
            UPDATE users SET profile_pic = ${uploadResult.url}, profile_pic_public_id = ${uploadResult.public_id}
            WHERE user_id = ${user.user_id} RETURNING user_id,name,profile_pic;
        `;
    res.json({
        message: "Profile pic updated.",
        updateUser,
    });
});
