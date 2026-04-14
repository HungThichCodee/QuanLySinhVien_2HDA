let enrollmentModel = require('../schemas/enrollments')
let courseClassModel = require('../schemas/courseclasses')
let studentModel = require('../schemas/students')
let gradeModel = require('../schemas/grades')
let mongoose = require('mongoose')
let { isOverlap } = require('../utils/schedules')

module.exports = {
    CreateAnEnrollment: async function (student, courseClass, session) {
        let newItem = new enrollmentModel({
            student: student,
            courseClass: courseClass
        });
        await newItem.save({ session });
        return newItem;
    },
    FindEnrollmentById: async function (id) {
        try {
            return await enrollmentModel.findOne({
                _id: id,
                isDeleted: false
            }).populate('student').populate('courseClass')
        } catch (error) {
            return false
        }
    },
    FindEnrollmentsByStudent: async function (studentId) {
        return await enrollmentModel.find({
            student: studentId,
            isDeleted: false
        }).populate({
            path: 'courseClass',
            populate: [
                { path: 'semester' },
                { path: 'subject' },
                { path: 'teacher' }
            ]
        })
    },
    FindEnrollmentsByCourseClass: async function (courseClassId) {
        return await enrollmentModel.find({
            courseClass: courseClassId,
            isDeleted: false
        }).populate('student')
    },
    FindMyEnrollments: async function (userId) {
        let student = await studentModel.findOne({ user: userId, isDeleted: false })
        if (!student) {
            return { error: "student profile khong ton tai", status: 404 }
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
        return { data: enrollments }
    },
    RegisterEnrollment: async function (userId, courseClassId) {
        let session = await mongoose.startSession();
        session.startTransaction()
        try {
            let student = await studentModel.findOne({ user: userId, isDeleted: false })
            if (!student) {
                await session.abortTransaction()
                session.endSession()
                return { error: "student profile khong ton tai", status: 404 }
            }
            let courseClass = await courseClassModel.findOne({
                _id: courseClassId,
                isDeleted: false
            }).populate('subject').populate('semester')
            if (!courseClass) {
                await session.abortTransaction()
                session.endSession()
                return { error: "lop hoc phan khong ton tai", status: 404 }
            }
            let existEnrollment = await enrollmentModel.findOne({
                student: student._id,
                courseClass: courseClassId,
                isDeleted: false
            })
            if (existEnrollment) {
                await session.abortTransaction()
                session.endSession()
                return { error: "da dang ky lop hoc phan nay roi", status: 409 }
            }
            let myEnrollments = await enrollmentModel.find({
                student: student._id,
                isDeleted: false
            }).populate({
                path: 'courseClass',
                populate: [{ path: 'subject' }, { path: 'semester' }]
            })
            for (let i = 0; i < myEnrollments.length; i++) {
                let enrolled = myEnrollments[i].courseClass
                if (!enrolled || enrolled.isDeleted) continue
                if (String(enrolled.semester?._id) === String(courseClass.semester?._id) &&
                    String(enrolled.subject?._id) === String(courseClass.subject?._id)) {
                    await session.abortTransaction()
                    session.endSession()
                    return { error: "Da dang ky mon " + courseClass.subject.name + " trong hoc ky nay roi", status: 400 }
                }
                if (String(enrolled.semester?._id) === String(courseClass.semester?._id) &&
                    enrolled.schedule && courseClass.schedule &&
                    enrolled.schedule.dayOfWeek === courseClass.schedule.dayOfWeek &&
                    isOverlap(enrolled.schedule.startPeriod, enrolled.schedule.endPeriod,
                        courseClass.schedule.startPeriod, courseClass.schedule.endPeriod)) {
                    await session.abortTransaction()
                    session.endSession()
                    return { error: "Trung lich voi lop " + enrolled.subject?.name + " (Thu " + enrolled.schedule.dayOfWeek + ", tiet " + enrolled.schedule.startPeriod + "-" + enrolled.schedule.endPeriod + ")", status: 400 }
                }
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
            let updated = await courseClassModel.findOneAndUpdate(
                { _id: courseClassId, $expr: { $lt: ["$currentStudents", "$maxStudents"] } },
                { $inc: { currentStudents: 1 } },
                { session: session, new: true }
            )
            if (!updated) {
                await session.abortTransaction()
                session.endSession()
                return { error: "lop hoc phan da day", status: 400 }
            }
            await session.commitTransaction()
            session.endSession()
            return { data: newEnrollment }
        } catch (error) {
            await session.abortTransaction()
            session.endSession()
            return { error: error.message, status: 400 }
        }
    }
}
