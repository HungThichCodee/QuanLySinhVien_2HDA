var express = require('express');
var router = express.Router();
const { checkLogin, checkRole } = require("../utils/authHandler");
let notificationController = require('../controllers/notifications')

router.get('/', checkLogin, async function (req, res, next) {
  let notifications = await notificationController.FindNotificationsByUser(req.user._id);
  res.send(notifications)
});
router.get('/unread', checkLogin, async function (req, res, next) {
  let notifications = await notificationController.FindUnreadByUser(req.user._id);
  res.send(notifications)
});
router.put('/:id/read', checkLogin, async function (req, res, next) {
  try {
    let result = await notificationController.MarkAsRead(req.params.id, req.user._id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.post('/', checkLogin, checkRole("ADMIN", "TEACHER"), async function (req, res, next) {
  try {
    let { title, content, targetType, targetId } = req.body;
    let senderName = req.user.fullName || req.user.username;
    let result = await notificationController.SendNotification(
      req.user._id, senderName, title, content, targetType, targetId
    );
    res.send(result)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.delete('/:id', checkLogin, async function (req, res, next) {
  try {
    let result = await notificationController.SoftDeleteNotification(req.params.id, req.user._id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});

module.exports = router;
