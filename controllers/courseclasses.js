let courseClassModel = require('../schemas/courseclasses')
let teacherModel = require('../schemas/teachers')
let rooms = require('../utils/rooms')
let { VALID_SLOTS, DAYS_OF_WEEK, isValidSlot, isOverlap } = require('../utils/schedules')

module.exports = {
    CreateACourseClass: async function (semester, subject, teacher, maxStudents, room, schedule, session) {
        let newItem = new courseClassModel({
            semester: semester,
            subject: subject,
            teacher: teacher,
            maxStudents: maxStudents,
            room: room,
            schedule: schedule
        });
        await newItem.save({ session });
        return newItem;
    },
    FindCourseClassById: async function (id) {
        try {
            return await courseClassModel.findOne({
                _id: id,
                isDeleted: false
            }).populate('semester').populate('subject').populate('teacher')
        } catch (error) {
            return false
        }
    },
    FindCourseClassesByTeacher: async function (teacherId) {
        return await courseClassModel.find({
            teacher: teacherId,
            isDeleted: false
        }).populate('semester').populate('subject').populate('teacher')
    },
    FindCourseClassesBySemester: async function (semesterId) {
        return await courseClassModel.find({
            semester: semesterId,
            isDeleted: false
        }).populate('semester').populate('subject').populate('teacher')
    },
    FindAllCourseClasses: async function (filter, nameKeyword) {
        let data = await courseClassModel.find(filter)
            .populate('semester')
            .populate('subject')
            .populate({
                path: 'teacher',
                populate: { path: 'user', select: 'fullName' }
            });
        if (nameKeyword) {
            let keyword = nameKeyword.toLowerCase();
            data = data.filter(function (item) {
                return item.subject && item.subject.name && item.subject.name.toLowerCase().includes(keyword);
            });
        }
        return data
    },
    FindMyTeachingClasses: async function (userId) {
        let teacher = await teacherModel.findOne({ user: userId, isDeleted: false })
        if (!teacher) {
            return { error: "teacher profile khong ton tai", status: 404 }
        }
        let data = await courseClassModel.find({
            teacher: teacher._id,
            isDeleted: false
        }).populate('semester').populate('subject').populate({
            path: 'teacher',
            populate: { path: 'user', select: 'fullName' }
        })
        return { data: data }
    },
    FindOneById: async function (id) {
        try {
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
                return result[0]
            }
            return null
        } catch (error) {
            return false
        }
    },
    GetRooms: function () {
        return rooms
    },
    GetScheduleSlots: function () {
        return {
            daysOfWeek: DAYS_OF_WEEK,
            slots: VALID_SLOTS
        }
    },
    GetAvailableSlots: async function (semester, teacher) {
        let existingClasses = await courseClassModel.find({
            semester: semester,
            teacher: teacher,
            isDeleted: false
        })
        let availableSlots = []
        for (let i = 0; i < DAYS_OF_WEEK.length; i++) {
            let day = DAYS_OF_WEEK[i]
            for (let j = 0; j < VALID_SLOTS.length; j++) {
                let slot = VALID_SLOTS[j]
                let hasConflict = false
                for (let k = 0; k < existingClasses.length; k++) {
                    let cc = existingClasses[k]
                    if (cc.schedule.dayOfWeek === day &&
                        isOverlap(cc.schedule.startPeriod, cc.schedule.endPeriod, slot.startPeriod, slot.endPeriod)) {
                        hasConflict = true
                        break
                    }
                }
                if (!hasConflict) {
                    availableSlots.push({
                        dayOfWeek: day,
                        startPeriod: slot.startPeriod,
                        endPeriod: slot.endPeriod
                    })
                }
            }
        }
        return availableSlots
    },
    GetAvailableRooms: async function (semester, dayOfWeek, startPeriod, endPeriod) {
        let existingClasses = await courseClassModel.find({
            semester: semester,
            'schedule.dayOfWeek': dayOfWeek,
            isDeleted: false
        })
        let occupiedRooms = []
        for (let i = 0; i < existingClasses.length; i++) {
            let cc = existingClasses[i]
            if (isOverlap(cc.schedule.startPeriod, cc.schedule.endPeriod, startPeriod, endPeriod)) {
                occupiedRooms.push(cc.room)
            }
        }
        let availableRooms = rooms.filter(function (r) {
            return !occupiedRooms.includes(r)
        })
        return availableRooms
    },
    CreateCourseClassWithValidation: async function (body) {
        if (!body.schedule || !body.schedule.dayOfWeek || !body.schedule.startPeriod || !body.schedule.endPeriod) {
            return { error: "schedule (dayOfWeek, startPeriod, endPeriod) la bat buoc", status: 400 }
        }
        if (!isValidSlot(body.schedule.startPeriod, body.schedule.endPeriod)) {
            return { error: "Ca hoc khong hop le. Chi chap nhan: 1-3, 4-6, 2-6, 7-11", status: 400 }
        }
        if (body.schedule.dayOfWeek < 2 || body.schedule.dayOfWeek > 7) {
            return { error: "dayOfWeek chi tu 2 den 7 (Thu 2 - Thu 7)", status: 400 }
        }
        if (body.room && !rooms.includes(body.room)) {
            return { error: "Phong hoc khong ton tai trong he thong", status: 400 }
        }
        let teacherClasses = await courseClassModel.find({
            semester: body.semester,
            teacher: body.teacher,
            'schedule.dayOfWeek': body.schedule.dayOfWeek,
            isDeleted: false
        })
        for (let i = 0; i < teacherClasses.length; i++) {
            let cc = teacherClasses[i]
            if (isOverlap(cc.schedule.startPeriod, cc.schedule.endPeriod, body.schedule.startPeriod, body.schedule.endPeriod)) {
                return {
                    error: "Giao vien bi trung lich day (Thu " + body.schedule.dayOfWeek + ", tiet " + cc.schedule.startPeriod + "-" + cc.schedule.endPeriod + ")",
                    status: 400
                }
            }
        }
        if (body.room) {
            let roomClasses = await courseClassModel.find({
                semester: body.semester,
                room: body.room,
                'schedule.dayOfWeek': body.schedule.dayOfWeek,
                isDeleted: false
            })
            for (let i = 0; i < roomClasses.length; i++) {
                let cc = roomClasses[i]
                if (isOverlap(cc.schedule.startPeriod, cc.schedule.endPeriod, body.schedule.startPeriod, body.schedule.endPeriod)) {
                    return {
                        error: "Phong " + body.room + " bi trung lich (Thu " + body.schedule.dayOfWeek + ", tiet " + cc.schedule.startPeriod + "-" + cc.schedule.endPeriod + ")",
                        status: 400
                    }
                }
            }
        }
        let newItem = new courseClassModel({
            semester: body.semester,
            subject: body.subject,
            teacher: body.teacher,
            maxStudents: body.maxStudents,
            room: body.room,
            schedule: body.schedule
        })
        await newItem.save()
        await newItem.populate('semester')
        await newItem.populate('subject')
        await newItem.populate({
            path: 'teacher',
            populate: { path: 'user', select: 'fullName' }
        })
        return { data: newItem }
    },
    UpdateCourseClassWithValidation: async function (id, body) {
        let existing = await courseClassModel.findOne({ _id: id, isDeleted: false })
        if (!existing) {
            return { error: "ID NOT FOUND", status: 404 }
        }
        let semester = body.semester || existing.semester
        let teacher = body.teacher || existing.teacher
        let room = body.room !== undefined ? body.room : existing.room
        let schedule = body.schedule || existing.schedule
        if (body.schedule) {
            if (!schedule.dayOfWeek || !schedule.startPeriod || !schedule.endPeriod) {
                return { error: "schedule (dayOfWeek, startPeriod, endPeriod) la bat buoc", status: 400 }
            }
            if (!isValidSlot(schedule.startPeriod, schedule.endPeriod)) {
                return { error: "Ca hoc khong hop le. Chi chap nhan: 1-3, 4-6, 2-6, 7-11", status: 400 }
            }
            if (schedule.dayOfWeek < 2 || schedule.dayOfWeek > 7) {
                return { error: "dayOfWeek chi tu 2 den 7 (Thu 2 - Thu 7)", status: 400 }
            }
        }
        if (body.room && !rooms.includes(body.room)) {
            return { error: "Phong hoc khong ton tai trong he thong", status: 400 }
        }
        let teacherClasses = await courseClassModel.find({
            _id: { $ne: id },
            semester: semester,
            teacher: teacher,
            'schedule.dayOfWeek': schedule.dayOfWeek,
            isDeleted: false
        })
        for (let i = 0; i < teacherClasses.length; i++) {
            let cc = teacherClasses[i]
            if (isOverlap(cc.schedule.startPeriod, cc.schedule.endPeriod, schedule.startPeriod, schedule.endPeriod)) {
                return {
                    error: "Giao vien bi trung lich day (Thu " + schedule.dayOfWeek + ", tiet " + cc.schedule.startPeriod + "-" + cc.schedule.endPeriod + ")",
                    status: 400
                }
            }
        }
        if (room) {
            let roomClasses = await courseClassModel.find({
                _id: { $ne: id },
                semester: semester,
                room: room,
                'schedule.dayOfWeek': schedule.dayOfWeek,
                isDeleted: false
            })
            for (let i = 0; i < roomClasses.length; i++) {
                let cc = roomClasses[i]
                if (isOverlap(cc.schedule.startPeriod, cc.schedule.endPeriod, schedule.startPeriod, schedule.endPeriod)) {
                    return {
                        error: "Phong " + room + " bi trung lich (Thu " + schedule.dayOfWeek + ", tiet " + cc.schedule.startPeriod + "-" + cc.schedule.endPeriod + ")",
                        status: 400
                    }
                }
            }
        }
        let result = await courseClassModel.findByIdAndUpdate(id, body, { new: true })
        return { data: result }
    },
    SoftDeleteCourseClass: async function (id) {
        let result = await courseClassModel.findOne({
            isDeleted: false,
            _id: id
        });
        if (!result) return null
        result.isDeleted = true
        await result.save()
        return result
    }
}
