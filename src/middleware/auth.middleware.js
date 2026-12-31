const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken');
const tokenblackListModel = require('../models/blackList.model')

const authMiddleware = async(req, res, next) =>{
    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ];

    if(!token){
        return res.status(401).json({
            message: "Unauthorized Access, token is missing",
        })
    }

    const isTokenBlackListed = await tokenblackListModel.findOne({ token: token });
    if (isTokenBlackListed) {
        return res.status(401).json({
            message: "Unauthorized Access, token is blacklisted",
        });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) {
            throw error;
        }
        return res.status(401).json({
            message: "Unauthorized Access, token is Invalid"
        });
    }

    const user = await userModel.findById(decoded.userId);
    if (!user) {
        return res.status(401).json({
            message: "Unauthorized Access, user not found"
        });
    }

    req.user = user;
    return next();
}

const authSystemMiddleware = async(req, res, next) =>{
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message: "Unauthorized Access, token is missing",
        })
    }

    const isTokenBlackListed = await tokenblackListModel.findOne({ token: token });
    if (isTokenBlackListed) {
        return res.status(401).json({
            message: "Unauthorized Access, token is blacklisted",
        });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) {
            throw error;
        }
        return res.status(401).json({
            message: "Unauthorized Access, token is Invalid"
        });
    }

    const user = await userModel.findById(decoded.userId).select("+systemUser");
    if (!user) {
        return res.status(401).json({
            message: "Unauthorized Access, user not found"
        });
    }
    if (!user.systemUser) {
        return res.status(403).json({
            message: "Forbidden Access, not a system User"
        });
    }

    req.user = user;
    return next();
}

module.exports = { authMiddleware, authSystemMiddleware } 