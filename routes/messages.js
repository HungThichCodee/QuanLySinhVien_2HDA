var express = require('express');
var router = express.Router();
let { checkLogin } = require('../utils/authHandler')
let { uploadImage } = require('../utils/uploadHandler')
let messageController = require('../controllers/messages')

router.post('/', checkLogin, uploadImage.single('file'), async function (req, res, next) {
    try {
        let textContent = req.body.text || req.body.content;
        let result = await messageController.SendMessage(req.user._id, req.body.to, textContent, req.file);
        if (result.error) {
            return res.status(result.status).send({ message: result.error })
        }
        res.send(result.data)
    } catch (error) {
        res.status(404).send({ message: error.message })
    }
})

router.get('/contacts', checkLogin, async function (req, res, next) {
    try {
        let contacts = await messageController.GetContacts(req.user);
        res.send(contacts);
    } catch (error) {
        res.status(404).send({ message: error.message });
    }
});

router.get('/:userid', checkLogin, async function (req, res, next) {
    try {
        let result = await messageController.GetConversation(req.user._id, req.params.userid);
        if (result.error) {
            return res.status(result.status).send({ message: result.error })
        }
        res.send(result.data)
    } catch (error) {
        res.status(404).send({ message: error.message })
    }
})

router.get('/', checkLogin, async function (req, res, next) {
    try {
        let result = await messageController.GetRecentChats(req.user._id);
        res.send(result)
    } catch (error) {
        res.status(400).send({ message: error.message })
    }
})

module.exports = router;