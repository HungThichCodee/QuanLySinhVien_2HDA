let attendanceModel = require('../schemas/attendances')
let enrollmentModel = require('../schemas/enrollments')

module.exports = {
    CreateAnAttendance: async function (enrollment, date, status, note) {
        let newItem = new attendanceModel({
            enrollment: enrollment,
            date: date,
            status: status,
            note: note
        });
        await newItem.save();
        return newItem;
    },
    FindAttendancesByEnrollment: async function (enrollmentId) {
        return await attendanceModel.find({
            enrollment: enrollmentId
        }).sort({ date: -1 })
    },
    FindAttendancesByCourseClass: async function (courseClassId) {
        let enrollments = await enrollmentModel.find({
            courseClass: courseClassId,
            isDeleted: false
        })
        let enrollmentIds = enrollments.map(function (e) { return e._id })
        return await attendanceModel.find({
            enrollment: { $in: enrollmentIds }
        }).populate({
            path: 'enrollment',
            populate: { path: 'student' }
        }).sort({ date: -1 })
    },
    CreateAttendanceWithCheck: async function (enrollmentId, date, status, note) {
        let enrollment = await enrollmentModel.findOne({
            _id: enrollmentId,
            isDeleted: false
        })
        if (!enrollment) {
            return { error: "enrollment khong ton tai", status: 404 }
        }
        let newItem = new attendanceModel({
            enrollment: enrollmentId,
            date: date,
            status: status,
            note: note
        })
        await newItem.save()
        return { data: newItem }
    },
    BulkUpsertAttendances: async function (records) {
        let result = [];
        for (const record of records) {
            let updatedItem = await attendanceModel.findOneAndUpdate(
                { enrollment: record.enrollmentId, date: new Date(record.date) },
                { status: record.status, note: record.note },
                { new: true, upsert: true }
            )
            result.push(updatedItem)
        }
        return result
    },
    UpdateAttendance: async function (id, body) {
        return await attendanceModel.findByIdAndUpdate(
            id, body, { new: true }
        )
    }
}
