var express = require('express');
var router = express.Router();
let courseClassController = require('../controllers/courseclasses')
const { checkLogin, checkRole } = require("../utils/authHandler");

router.get('/', async function (req, res, next) {
  let queries = req.query;
  let filter = { isDeleted: false };
  if (queries.semester) filter.semester = queries.semester;
  if (queries.teacher) filter.teacher = queries.teacher;
  let data = await courseClassController.FindAllCourseClasses(filter, queries.name);
  res.send(data);
});
router.get('/my/teaching', checkLogin, checkRole("TEACHER"), async function (req, res, next) {
  try {
    let result = await courseClassController.FindMyTeachingClasses(req.user._id);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/rooms', async function (req, res, next) {
  res.send(courseClassController.GetRooms())
});
router.get('/schedule-slots', async function (req, res, next) {
  res.send(courseClassController.GetScheduleSlots())
});
router.get('/available-slots', async function (req, res, next) {
  try {
    let semester = req.query.semester;
    let teacher = req.query.teacher;
    if (!semester || !teacher) {
      return res.status(400).send({ message: "semester va teacher la bat buoc" })
    }
    let availableSlots = await courseClassController.GetAvailableSlots(semester, teacher);
    res.send(availableSlots)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/available-rooms', async function (req, res, next) {
  try {
    let semester = req.query.semester;
    let dayOfWeek = parseInt(req.query.dayOfWeek);
    let startPeriod = parseInt(req.query.startPeriod);
    let endPeriod = parseInt(req.query.endPeriod);
    if (!semester || !dayOfWeek || !startPeriod || !endPeriod) {
      return res.status(400).send({ message: "semester, dayOfWeek, startPeriod, endPeriod la bat buoc" })
    }
    let availableRooms = await courseClassController.GetAvailableRooms(semester, dayOfWeek, startPeriod, endPeriod);
    res.send(availableRooms)
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
});
router.get('/:id', async function (req, res, next) {
  try {
    let result = await courseClassController.FindOneById(req.params.id);
    if (result) {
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
});
router.post('/', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await courseClassController.CreateCourseClassWithValidation(req.body);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.put('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await courseClassController.UpdateCourseClassWithValidation(req.params.id, req.body);
    if (result.error) {
      return res.status(result.status).send({ message: result.error })
    }
    res.send(result.data)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})
router.delete('/:id', checkLogin, checkRole("ADMIN"), async function (req, res) {
  try {
    let result = await courseClassController.SoftDeleteCourseClass(req.params.id)
    if (result) {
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
