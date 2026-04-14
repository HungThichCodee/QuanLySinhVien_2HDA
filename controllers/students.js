let studentModel = require('../schemas/students')
let enrollmentModel = require('../schemas/enrollments')
let userController = require('./users')
let mongoose = require('mongoose')

module.exports = {
    CreateAStudent: async function (user, studentCode, fullName, phone, email, dateOfBirth, classId, session) {
        let newItem = new studentModel({
            user: user,
            studentCode: studentCode,
            fullName: fullName,
            phone: phone,
            email: email,
            dateOfBirth: dateOfBirth,
            class: classId
        });
        await newItem.save({ session });
        return newItem;
    },
    FindStudentById: async function (id) {
        try {
            return await studentModel.findOne({
                _id: id,
                isDeleted: false
            }).populate('user').populate('class')
        } catch (error) {
            return false
        }
    },
    FindStudentByUserId: async function (userId) {
        try {
            return await studentModel.findOne({
                user: userId,
                isDeleted: false
            }).populate('user').populate('class')
        } catch (error) {
            return false
        }
    },
    FindStudentByCode: async function (studentCode) {
        return await studentModel.findOne({
            studentCode: studentCode,
            isDeleted: false
        })
    },
    FindAllStudents: async function (filter) {
        return await studentModel.find(filter).populate('user').populate('class')
    },
    FindTrashStudents: async function () {
        return await studentModel.find({ isDeleted: true }).populate('user').populate('class')
    },
    RestoreStudent: async function (id) {
        let updatedItem = await studentModel.findByIdAndUpdate(
            id,
            { isDeleted: false },
            { new: true }
        );
        if (!updatedItem) return null
        await updatedItem.populate('user')
        await updatedItem.populate('class')
        return updatedItem
    },
    CreateStudentWithUser: async function (username, password, email, fullName, studentCode, phone, dateOfBirth, classId) {
        let session = await mongoose.startSession();
        session.startTransaction()
        try {
            let newUser = await userController.CreateAnUser(
                username, password || 'Default@123', email,
                'STUDENT', session, fullName
            )
            let newStudent = new studentModel({
                user: newUser._id,
                studentCode: studentCode,
                fullName: fullName,
                phone: phone,
                email: email,
                dateOfBirth: dateOfBirth,
                class: classId
            })
            await newStudent.save({ session })
            await newStudent.populate('user')
            await newStudent.populate('class')
            await session.commitTransaction()
            session.endSession()
            return { data: newStudent }
        } catch (err) {
            await session.abortTransaction()
            session.endSession()
            return { error: err.message, status: 400 }
        }
    },
    UpdateStudent: async function (id, body) {
        let updatedItem = await studentModel.findByIdAndUpdate(id, body, { new: true });
        if (!updatedItem) return null
        await updatedItem.populate('user')
        await updatedItem.populate('class')
        return updatedItem
    },
    SoftDeleteStudent: async function (id) {
        let student = await studentModel.findOne({ _id: id, isDeleted: false })
        if (!student) {
            return { error: "id not found", status: 404 }
        }
        let activeEnrollment = await enrollmentModel.findOne({ student: id, isDeleted: false })
        if (activeEnrollment) {
            return { error: "Khong the xoa. Sinh vien dang theo hoc lop hoc phan", status: 400 }
        }
        student.isDeleted = true
        await student.save()
        return { data: student }
    }
}
