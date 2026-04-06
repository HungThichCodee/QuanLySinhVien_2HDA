var express = require('express');
var router = express.Router();
const { checkLogin, checkRole } = require("../utils/authHandler");
let enrollmentModel = require('../schemas/enrollments')
let courseClassModel = require('../schemas/courseclasses')
let studentModel = require('../schemas/students')
let gradeModel = require('../schemas/grades')
let mongoose = require('mongoose')

router.get('/', checkLogin, async function (req, res, next) {
  try {
    let student = await studentModel.findOne({ user: req.user._id, isDeleted: false })
    if (!student) {
      res.status(404).send({ message: "student profile khong ton tai" })
      return;
    }
    let enrollments = await enrollmentModel.find({
      student: student._id,
      isDeleted: false
    }).populate({
      path: 'courseClass',
      populate: [
        { path: 'semester' },
        { path: 'subject' },
        { path: 'teacher' }
      ]
    })
    res.send(enrollments)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/courseclass/:courseClassId', checkLogin, async function (req, res, next) {
  try {
    let enrollments = await enrollmentModel.find({
      courseClass: req.params.courseClassId,
      isDeleted: false
    }).populate('student')
    res.send(enrollments)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.post('/register', checkLogin, checkRole("STUDENT"), async function (req, res, next) {
  let session = await mongoose.startSession();
  session.startTransaction()
  try {
    let { courseClassId } = req.body;
    let student = await studentModel.findOne({ user: req.user._id, isDeleted: false })
    if (!student) {
      await session.abortTransaction()
      session.endSession()
      res.status(404).send({ message: "student profile khong ton tai" })
      return;
    }
    let courseClass = await courseClassModel.findOne({
      _id: courseClassId,
      isDeleted: false
    })
    if (!courseClass) {
      await session.abortTransaction()
      session.endSession()
      res.status(404).send({ message: "lop hoc phan khong ton tai" })
      return;
    }
    if (courseClass.currentStudents >= courseClass.maxStudents) {
      await session.abortTransaction()
      session.endSession()
      res.status(404).send({ message: "lop hoc phan da day" })
      return;
    }
    let existEnrollment = await enrollmentModel.findOne({
      student: student._id,
      courseClass: courseClassId,
      isDeleted: false
    })
    if (existEnrollment) {
      await session.abortTransaction()
      session.endSession()
      res.status(404).send({ message: "da dang ky lop hoc phan nay roi" })
      return;
    }
    let newEnrollment = new enrollmentModel({
      student: student._id,
      courseClass: courseClassId
    })
    await newEnrollment.save({ session })
    let newGrade = new gradeModel({
      enrollment: newEnrollment._id
    })
    await newGrade.save({ session })
    courseClass.currentStudents += 1;
    await courseClass.save({ session })
    await session.commitTransaction()
    session.endSession()
    res.send(newEnrollment)
  } catch (error) {
    await session.abortTransaction()
    session.endSession()
    res.status(404).send(error.message)
  }
})
router.post('/cancel', checkLogin, checkRole("STUDENT"), async function (req, res, next) {
  let session = await mongoose.startSession();
  session.startTransaction()
  try {
    let { courseClassId } = req.body;
    let student = await studentModel.findOne({ user: req.user._id, isDeleted: false })
    if (!student) {
      await session.abortTransaction()
      session.endSession()
      res.status(404).send({ message: "student profile khong ton tai" })
      return;
    }
    let enrollment = await enrollmentModel.findOne({
      student: student._id,
      courseClass: courseClassId,
      isDeleted: false
    })
    if (!enrollment) {
      await session.abortTransaction()
      session.endSession()
      res.status(404).send({ message: "chua dang ky lop hoc phan nay" })
      return;
    }
    enrollment.isDeleted = true;
    await enrollment.save({ session })
    let grade = await gradeModel.findOne({ enrollment: enrollment._id, isDeleted: false })
    if (grade) {
      grade.isDeleted = true;
      await grade.save({ session })
    }
    let courseClass = await courseClassModel.findById(courseClassId)
    courseClass.currentStudents -= 1;
    await courseClass.save({ session })
    await session.commitTransaction()
    session.endSession()
    res.send(enrollment)
  } catch (error) {
    await session.abortTransaction()
    session.endSession()
    res.status(404).send(error.message)
  }
})

module.exports = router;
