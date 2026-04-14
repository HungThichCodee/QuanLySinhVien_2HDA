var express = require('express');
var router = express.Router();
const { checkLogin, checkRole } = require("../utils/authHandler");
let attendanceController = require('../controllers/attendances')

router.get('/enrollment/:enrollmentId', checkLogin, async function (req, res, next) {
  try {
    let attendances = await attendanceController.FindAttendancesByEnrollment(req.params.enrollmentId);
    res.send(attendances)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/courseclass/:courseClassId', checkLogin, checkRole("TEACHER", "ADMIN"), async function (req, res, next) {
  try {
    let attendances = await attendanceController.FindAttendancesByCourseClass(req.params.courseClassId);
    res.send(attendances)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.post('/', checkLogin, checkRole("TEACHER", "ADMIN"), async function (req, res, next) {
  try {
    let { enrollmentId, date, status, note } = req.body;
    let result = await attendanceController.CreateAttendanceWithCheck(enrollmentId, date, status, note);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.post('/bulk', checkLogin, checkRole("TEACHER", "ADMIN"), async function (req, res, next) {
  try {
    let { records } = req.body;
    let result = await attendanceController.BulkUpsertAttendances(records);
    res.send(result)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.put('/:id', checkLogin, checkRole("TEACHER", "ADMIN"), async function (req, res, next) {
  try {
    let result = await attendanceController.UpdateAttendance(req.params.id, req.body);
    res.send(result)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});

module.exports = router;
