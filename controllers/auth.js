let userController = require('./users')
let studentModel = require('../schemas/students')
let mongoose = require('mongoose')
let bcrypt = require('bcrypt')
let jwt = require('jsonwebtoken')
let crypto = require('crypto')
let { sendMail } = require('../utils/mailHandler')

module.exports = {
    RegisterStudent: async function (username, password, email, fullName, studentCode, classId) {
        let session = await mongoose.startSession();
        session.startTransaction()
        try {
            let newUser = await userController.CreateAnUser(
                username, password, email, 'STUDENT', session, fullName
            )
            let newStudent = new studentModel({
                user: newUser._id,
                studentCode: studentCode || username,
                fullName: fullName || username,
                email: email,
                class: classId
            })
            await newStudent.save({ session });
            await newStudent.populate('user');
            await session.commitTransaction()
            session.endSession()
            return { data: newStudent }
        } catch (error) {
            await session.abortTransaction()
            session.endSession()
            return { error: error.message, status: 404 }
        }
    },
    LoginUser: async function (username, password) {
        let user = await userController.FindUserByUsername(username);
        if (!user) {
            return { error: "thong tin dang nhap khong dung", status: 404 }
        }
        if (!user.lockTime || user.lockTime < Date.now()) {
            if (bcrypt.compareSync(password, user.password)) {
                user.loginCount = 0;
                await user.save();
                let token = jwt.sign({
                    id: user._id,
                }, process.env.JWT_SECRET, {
                    expiresIn: process.env.JWT_EXPIRES_IN
                })
                return { data: token }
            } else {
                user.loginCount++;
                if (user.loginCount >= 3) {
                    user.loginCount = 0;
                    user.lockTime = new Date(Date.now() + 60 * 60 * 1000)
                }
                await user.save();
                return { error: "thong tin dang nhap khong dung", status: 404 }
            }
        } else {
            return { error: "user dang bi ban", status: 404 }
        }
    },
    ChangePassword: async function (user, oldpassword, newpassword) {
        if (bcrypt.compareSync(oldpassword, user.password)) {
            user.password = newpassword;
            await user.save();
            return { data: "doi pass thanh cong" }
        } else {
            return { error: "old password khong dung", status: 404 }
        }
    },
    ForgotPassword: async function (email) {
        let user = await userController.FindUserByEmail(email);
        if (user) {
            user.forgotPasswordToken = crypto.randomBytes(32).toString('hex');
            user.forgotPasswordTokenExp = Date.now() + 10 * 60 * 1000;
            await user.save();
            let url = process.env.FRONTEND_URL + "/reset-password/" + user.forgotPasswordToken
            sendMail(user.email, url);
        }
        return { data: "check mail de cap nhat passs" }
    },
    ResetPassword: async function (token, password) {
        let user = await userController.FindUserByToken(token);
        if (!user) {
            return { error: "token loi", status: 404 }
        }
        if (user.forgotPasswordTokenExp > Date.now()) {
            user.password = password;
            user.forgotPasswordToken = null;
            user.forgotPasswordTokenExp = null;
            await user.save()
            return { data: "cap nhat thanh cong" }
        } else {
            return { error: "ma het han", status: 404 }
        }
    }
}
