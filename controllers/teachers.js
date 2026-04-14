let teacherModel = require('../schemas/teachers')
let courseClassModel = require('../schemas/courseclasses')
let userController = require('./users')
let mongoose = require('mongoose')

module.exports = {
    CreateATeacher: async function (user, fullName, phone, email, department, session) {
        let newItem = new teacherModel({
            user: user,
            fullName: fullName,
            phone: phone,
            email: email,
            department: department
        });
        await newItem.save({ session });
        return newItem;
    },
    FindTeacherById: async function (id) {
        try {
            return await teacherModel.findOne({
                _id: id,
                isDeleted: false
            }).populate('user').populate('department')
        } catch (error) {
            return false
        }
    },
    FindTeacherByUserId: async function (userId) {
        try {
            return await teacherModel.findOne({
                user: userId,
                isDeleted: false
            }).populate('user').populate('department')
        } catch (error) {
            return false
        }
    },
    FindAllTeachers: async function (filter) {
        return await teacherModel.find(filter).populate('user').populate('department')
    },
    FindTrashTeachers: async function () {
        return await teacherModel.find({ isDeleted: true }).populate('user').populate('department')
    },
    RestoreTeacher: async function (id) {
        let updatedItem = await teacherModel.findByIdAndUpdate(
            id,
            { isDeleted: false },
            { new: true }
        );
        if (!updatedItem) return null
        await updatedItem.populate('user')
        await updatedItem.populate('department')
        return updatedItem
    },
    CreateTeacherWithUser: async function (username, password, email, fullName, phone, department) {
        let session = await mongoose.startSession();
        session.startTransaction()
        try {
            let newUser = await userController.CreateAnUser(
                username, password || 'Default@123', email,
                'TEACHER', session, fullName
            )
            let newTeacher = new teacherModel({
                user: newUser._id,
                fullName: fullName,
                phone: phone,
                email: email,
                department: department
            })
            await newTeacher.save({ session })
            await newTeacher.populate('user')
            await newTeacher.populate('department')
            await session.commitTransaction()
            session.endSession()
            return { data: newTeacher }
        } catch (err) {
            await session.abortTransaction()
            session.endSession()
            return { error: err.message, status: 400 }
        }
    },
    UpdateTeacher: async function (id, body) {
        let updatedItem = await teacherModel.findByIdAndUpdate(id, body, { new: true });
        if (!updatedItem) return null
        await updatedItem.populate('user')
        await updatedItem.populate('department')
        return updatedItem
    },
    SoftDeleteTeacher: async function (id) {
        let teacher = await teacherModel.findOne({ _id: id, isDeleted: false })
        if (!teacher) {
            return { error: "id not found", status: 404 }
        }
        let activeCourseClass = await courseClassModel.findOne({ teacher: id, isDeleted: false })
        if (activeCourseClass) {
            return { error: "Khong the xoa. Giao vien dang giang day lop hoc phan", status: 400 }
        }
        teacher.isDeleted = true
        await teacher.save()
        return { data: teacher }
    }
}
