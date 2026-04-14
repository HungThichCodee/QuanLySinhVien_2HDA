let gradeModel = require('../schemas/grades')
let enrollmentModel = require('../schemas/enrollments')
let notificationModel = require('../schemas/notifications')
let studentModel = require('../schemas/students')

module.exports = {
    CreateAGrade: async function (enrollment, session) {
        let newItem = new gradeModel({
            enrollment: enrollment
        });
        await newItem.save({ session });
        return newItem;
    },
    FindGradeById: async function (id) {
        try {
            return await gradeModel.findOne({
                _id: id,
                isDeleted: false
            }).populate('enrollment')
        } catch (error) {
            return false
        }
    },
    FindGradeByEnrollment: async function (enrollmentId) {
        try {
            return await gradeModel.findOne({
                enrollment: enrollmentId,
                isDeleted: false
            }).populate('enrollment')
        } catch (error) {
            return false
        }
    },
    FindGradeByEnrollmentWithPopulate: async function (enrollmentId) {
        return await gradeModel.findOne({
            enrollment: enrollmentId,
            isDeleted: false
        }).populate({
            path: 'enrollment',
            populate: [
                { path: 'student' },
                {
                    path: 'courseClass',
                    populate: [{ path: 'subject' }, { path: 'semester' }]
                }
            ]
        })
    },
    FindGradesByCourseClass: async function (courseClassId) {
        let enrollments = await enrollmentModel.find({
            courseClass: courseClassId,
            isDeleted: false
        })
        let enrollmentIds = enrollments.map(function (e) { return e._id })
        return await gradeModel.find({
            enrollment: { $in: enrollmentIds },
            isDeleted: false
        }).populate({
            path: 'enrollment',
            populate: { path: 'student' }
        })
    },
    FindMyGrades: async function (userId) {
        let student = await studentModel.findOne({ user: userId, isDeleted: false })
        if (!student) {
            return { error: "student profile khong ton tai", status: 404 }
        }
        let enrollments = await enrollmentModel.find({ student: student._id, isDeleted: false })
        let enrollmentIds = enrollments.map(function (e) { return e._id })
        let grades = await gradeModel.find({
            enrollment: { $in: enrollmentIds },
            isDeleted: false
        }).populate({
            path: 'enrollment',
            populate: {
                path: 'courseClass',
                populate: [{ path: 'subject' }, { path: 'semester' }]
            }
        })
        return { data: grades }
    },
    UpdateGradeWithNotification: async function (id, body) {
        let grade = await gradeModel.findOne({ _id: id, isDeleted: false })
        if (!grade) {
            return { error: "grade khong ton tai", status: 404 }
        }
        if (body.attendanceScore !== undefined) grade.attendanceScore = body.attendanceScore;
        if (body.midtermScore !== undefined) grade.midtermScore = body.midtermScore;
        if (body.finalScore !== undefined) grade.finalScore = body.finalScore;
        if (grade.attendanceScore !== undefined && grade.midtermScore !== undefined && grade.finalScore !== undefined) {
            grade.averageScore = Math.round((grade.attendanceScore * 0.1 + grade.midtermScore * 0.3 + grade.finalScore * 0.6) * 100) / 100;
        }
        await grade.save();
        let enrollment = await enrollmentModel.findById(grade.enrollment).populate('student')
        if (enrollment && enrollment.student) {
            let student = await studentModel.findById(enrollment.student._id).populate('user')
            if (student && student.user) {
                let newNotif = new notificationModel({
                    user: student.user._id,
                    title: "Cap nhat diem",
                    content: "Giao vien vua cap nhat diem cua ban"
                })
                await newNotif.save()
                let io = global._io;
                if (io) {
                    io.to('notification_' + student.user._id.toString()).emit('grade_updated', {
                        gradeId: grade._id,
                        message: "Giao vien vua cap nhat diem cua ban"
                    })
                }
            }
        }
        return { data: grade }
    },
    BulkUpdateGrades: async function (grades) {
        if (!grades || !Array.isArray(grades)) {
            return { error: "grades array la bat buoc", status: 400 }
        }
        let result = [];
        for (const item of grades) {
            let grade = await gradeModel.findOne({ _id: item.gradeId, isDeleted: false })
            if (!grade) continue;
            if (item.attendanceScore !== undefined) grade.attendanceScore = item.attendanceScore;
            if (item.midtermScore !== undefined) grade.midtermScore = item.midtermScore;
            if (item.finalScore !== undefined) grade.finalScore = item.finalScore;
            if (grade.attendanceScore !== undefined && grade.midtermScore !== undefined && grade.finalScore !== undefined) {
                grade.averageScore = Math.round((grade.attendanceScore * 0.1 + grade.midtermScore * 0.3 + grade.finalScore * 0.6) * 100) / 100;
            }
            await grade.save();
            result.push(grade)
            let enrollment = await enrollmentModel.findById(grade.enrollment).populate('student')
            if (enrollment && enrollment.student) {
                let student = await studentModel.findById(enrollment.student._id).populate('user')
                if (student && student.user) {
                    let newNotif = new notificationModel({
                        user: student.user._id,
                        title: "Cap nhat diem",
                        content: "Giao vien vua cap nhat diem cua ban"
                    })
                    await newNotif.save()
                    let io = global._io;
                    if (io) {
                        io.to('notification_' + student.user._id.toString()).emit('grade_updated', {
                            gradeId: grade._id,
                            message: "Giao vien vua cap nhat diem cua ban"
                        })
                    }
                }
            }
        }
        return { data: result }
    }
}
