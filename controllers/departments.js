let departmentModel = require('../schemas/departments')
let classModel = require('../schemas/classes')
let teacherModel = require('../schemas/teachers')
let studentModel = require('../schemas/students')
let mongoose = require('mongoose')

module.exports = {
    CreateADepartment: async function (name, description, session) {
        let newItem = new departmentModel({
            name: name,
            description: description
        });
        await newItem.save({ session });
        return newItem;
    },
    FindDepartmentById: async function (id) {
        try {
            return await departmentModel.findOne({
                _id: id,
                isDeleted: false
            })
        } catch (error) {
            return false
        }
    },
    FindAllDepartments: async function (filter) {
        return await departmentModel.find(filter)
    },
    FindTrashDepartments: async function () {
        return await departmentModel.find({ isDeleted: true })
    },
    UpdateDepartment: async function (id, body) {
        return await departmentModel.findByIdAndUpdate(
            id, body, { new: true }
        )
    },
    SoftDeleteDepartment: async function (id) {
        let session = await mongoose.startSession();
        session.startTransaction()
        try {
            let result = await departmentModel.findOne({
                isDeleted: false,
                _id: id
            });
            if (!result) {
                await session.abortTransaction()
                session.endSession()
                return { error: "ID NOT FOUND", status: 404 }
            }
            let hasTeachers = await teacherModel.findOne({ department: id, isDeleted: false })
            let hasClasses = await classModel.findOne({ department: id, isDeleted: false })
            if (hasTeachers || hasClasses) {
                let classes = await classModel.find({ department: id, isDeleted: false })
                let classIds = classes.map(function (c) { return c._id })
                if (classIds.length > 0) {
                    await studentModel.updateMany({ class: { $in: classIds }, isDeleted: false }, { isDeleted: true }, { session })
                }
                await classModel.updateMany({ department: id }, { isDeleted: true }, { session })
                await teacherModel.updateMany({ department: id }, { isDeleted: true }, { session })
            }
            result.isDeleted = true
            await result.save({ session });
            await session.commitTransaction()
            session.endSession()
            return { data: result }
        } catch (error) {
            await session.abortTransaction()
            session.endSession()
            return { error: error.message, status: 404 }
        }
    },
    RestoreDepartment: async function (id) {
        let session = await mongoose.startSession();
        session.startTransaction()
        try {
            let dept = await departmentModel.findOne({ isDeleted: true, _id: id });
            if (!dept) {
                await session.abortTransaction()
                session.endSession()
                return { error: "ID NOT FOUND", status: 404 }
            }
            dept.isDeleted = false;
            await dept.save({ session });
            let classes = await classModel.find({ department: id, isDeleted: true });
            let classIds = classes.map(function (c) { return c._id });
            await classModel.updateMany({ department: id, isDeleted: true }, { isDeleted: false }, { session });
            await teacherModel.updateMany({ department: id, isDeleted: true }, { isDeleted: false }, { session });
            if (classIds.length > 0) {
                await studentModel.updateMany({ class: { $in: classIds }, isDeleted: true }, { isDeleted: false }, { session });
            }
            await session.commitTransaction()
            session.endSession()
            return { data: dept }
        } catch (error) {
            await session.abortTransaction()
            session.endSession()
            return { error: error.message, status: 404 }
        }
    }
}
