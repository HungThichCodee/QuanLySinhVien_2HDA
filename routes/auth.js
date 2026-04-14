let express = require('express')
let router = express.Router()
let { RegisterValidator, validatedResult, ChangePasswordValidator } = require('../utils/validator')
const { checkLogin } = require('../utils/authHandler')
let authController = require('../controllers/auth')

router.post('/register', RegisterValidator, validatedResult, async function (req, res, next) {
    let { username, password, email, fullName, studentCode, classId } = req.body;
    let result = await authController.RegisterStudent(username, password, email, fullName, studentCode, classId);
    if (result.error) {
        return res.status(result.status).send(result.error)
    }
    res.send(result.data)
})

router.post('/login', async function (req, res, next) {
    let { username, password } = req.body;
    let result = await authController.LoginUser(username, password);
    if (result.error) {
        return res.status(result.status).send({ message: result.error })
    }
    res.cookie("TOKEN_LOGIN", result.data, {
        maxAge: 24 * 3600 * 1000,
        httpOnly: true,
        secure: false
    })
    res.send(result.data)
})

router.post("/logout", checkLogin, function (req, res, next) {
    res.cookie("TOKEN_LOGIN", null, {
        maxAge: 0,
        httpOnly: true,
        secure: false
    })
    res.send("logout thanh cong")
})

router.post('/changepassword', checkLogin, ChangePasswordValidator, async function (req, res, next) {
    let { oldpassword, newpassword } = req.body;
    let result = await authController.ChangePassword(req.user, oldpassword, newpassword);
    if (result.error) {
        return res.status(result.status).send(result.error)
    }
    res.send(result.data)
})

router.get('/me', checkLogin, function (req, res, next) {
    res.send(req.user)
})

router.post('/forgotpassword', async function (req, res, next) {
    let result = await authController.ForgotPassword(req.body.email);
    res.send(result.data);
})

router.post('/resetpassword/:token', async function (req, res, next) {
    let result = await authController.ResetPassword(req.params.token, req.body.password);
    if (result.error) {
        return res.status(result.status).send(result.error)
    }
    res.send(result.data)
})

module.exports = router;