var express = require('express');
var router = express.Router();
const { checkLogin, checkRole } = require("../utils/authHandler");
let enrollmentController = require('../controllers/enrollments')

router.get('/', checkLogin, async function (req, res, next) {
  try {
    let result = await enrollmentController.FindMyEnrollments(req.user._id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/courseclass/:courseClassId', checkLogin, async function (req, res, next) {
  try {
    let enrollments = await enrollmentController.FindEnrollmentsByCourseClass(req.params.courseClassId);
    res.send(enrollments)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.post('/register', checkLogin, checkRole("STUDENT"), async function (req, res, next) {
  let result = await enrollmentController.RegisterEnrollment(req.user._id, req.body.courseClassId);
  if (result.error) {
    return res.status(result.status).send({ message: result.error })
  }
  res.send(result.data)
});

module.exports = router;
