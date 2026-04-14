var express = require("express");
var router = express.Router();
let { uploadExcel, uploadImage } = require('../utils/uploadHandler')
let path = require('path')
let uploadController = require('../controllers/upload')

router.post('/one_file', uploadImage.single('file'), function (req, res, next) {
    res.send({
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size
    })
})
router.post('/multiple_file', uploadImage.array('files', 5), function (req, res, next) {
    res.send(req.files.map(function (f) {
        return {
            filename: f.filename,
            path: f.path,
            size: f.size
        }
    }))
})
router.get('/:filename', function (req, res, next) {
    let pathFile = path.join(__dirname, '../uploads', req.params.filename)
    res.sendFile(pathFile)
})

router.post('/excel', uploadExcel.single('file'), async function (req, res, next) {
    try {
        let pathFile = path.join(__dirname, '../uploads', req.file.filename)
        let result = await uploadController.ProcessStudentExcel(pathFile);
        res.send(result)
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
})

router.post('/excel/teachers', uploadExcel.single('file'), async function (req, res, next) {
    try {
        let pathFile = path.join(__dirname, '../uploads', req.file.filename)
        let result = await uploadController.ProcessTeacherExcel(pathFile);
        res.send(result)
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
})

router.post('/excel/grades', uploadExcel.single('file'), async function (req, res, next) {
    try {
        let pathFile = path.join(__dirname, '../uploads', req.file.filename)
        let result = await uploadController.ProcessGradeExcel(pathFile, req.body.courseClassId);
        if (result.error) {
            return res.status(result.status).send({ message: result.error })
        }
        res.send(result.data)
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
})

module.exports = router;