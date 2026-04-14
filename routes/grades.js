var express = require('express');
var router = express.Router();
const { checkLogin, checkRole } = require("../utils/authHandler");
let gradeController = require('../controllers/grades')

router.get('/enrollment/:enrollmentId', checkLogin, async function (req, res, next) {
  try {
    let grade = await gradeController.FindGradeByEnrollmentWithPopulate(req.params.enrollmentId);
    if (grade) {
      res.send(grade)
    } else {
      res.status(404).send({ message: "grade khong ton tai" })
    }
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/courseclass/:courseClassId', checkLogin, checkRole("TEACHER", "ADMIN"), async function (req, res, next) {
  try {
    let grades = await gradeController.FindGradesByCourseClass(req.params.courseClassId);
    res.send(grades)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/my', checkLogin, checkRole("STUDENT"), async function (req, res, next) {
  try {
    let result = await gradeController.FindMyGrades(req.user._id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.put('/bulk', checkLogin, checkRole("TEACHER", "ADMIN"), async function (req, res, next) {
  try {
    let result = await gradeController.BulkUpdateGrades(req.body.grades);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.put('/:id', checkLogin, checkRole("TEACHER", "ADMIN"), async function (req, res, next) {
  try {
    let result = await gradeController.UpdateGradeWithNotification(req.params.id, req.body);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});

module.exports = router;
