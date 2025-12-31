"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.myProfile = void 0;
const TryCatch_js_1 = require("../utils/TryCatch.js");
exports.myProfile = (0, TryCatch_js_1.TryCatch)(async (req, res, next) => {
    const user = req.user;
    res.json(user);
});
