var express = require('express');
var router = express.Router();
let courseClassModel = require('../schemas/courseclasses')
const { checkLogin, checkRole } = require("../utils/authHandler");
let teacherModel = require('../schemas/teachers')

router.get('/', async function (req, res, next) {
  let queries = req.query;
  let filter = { isDeleted: false };
  if (queries.semester) filter.semester = queries.semester;
  if (queries.teacher) filter.teacher = queries.teacher;
  let data = await courseClassModel.find(filter)
    .populate('semester')
    .populate('subject')
    .populate({
      path: 'teacher',
      populate: { path: 'user', select: 'fullName' }
    });
  res.send(data);
});
router.get('/my/teaching', checkLogin, checkRole("TEACHER"), async function (req, res, next) {
  try {
    let teacher = await teacherModel.findOne({ user: req.user._id, isDeleted: false })
    if (!teacher) {
      res.status(404).send({ message: "teacher profile khong ton tai" })
      return;
    }
    let data = await courseClassModel.find({
      teacher: teacher._id,
      isDeleted: false
    }).populate('semester').populate('subject')
    res.send(data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await courseClassModel.find({
      isDeleted: false,
      _id: id
    });
    if (result.length) {
      await result[0].populate('semester')
      await result[0].populate('subject')
      await result[0].populate({
        path: 'teacher',
        populate: { path: 'user', select: 'fullName' }
      })
      res.send(result[0])
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
});
router.post('/', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let newItem = new courseClassModel({
      semester: req.body.semester,
      subject: req.body.subject,
      teacher: req.body.teacher,
      maxStudents: req.body.maxStudents,
      room: req.body.room,
      schedule: req.body.schedule
    })
    await newItem.save()
    await newItem.populate('semester')
    await newItem.populate('subject')
    await newItem.populate('teacher')
    res.send(newItem)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.put('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let id = req.params.id;
    let result = await courseClassModel.findByIdAndUpdate(
      id, req.body, {
      new: true
    })
    res.send(result)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.delete('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let id = req.params.id;
    let result = await courseClassModel.findOne({
      isDeleted: false,
      _id: id
    });
    if (result) {
      result.isDeleted = true
      await result.save();
      res.send(result)
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})

module.exports = router;
