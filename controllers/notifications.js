let notificationModel = require('../schemas/notifications')
let userModel = require('../schemas/users')
let studentModel = require('../schemas/students')
let classModel = require('../schemas/classes')
let enrollmentModel = require('../schemas/enrollments')
let teacherModel = require('../schemas/teachers')

module.exports = {
    CreateANotification: async function (user, title, content) {
        let newItem = new notificationModel({
            user: user,
            title: title,
            content: content
        });
        await newItem.save();
        return newItem;
    },
    FindNotificationsByUser: async function (userId) {
        return await notificationModel.find({
            user: userId,
            isDeleted: false
        }).sort({ createdAt: -1 })
    },
    FindUnreadByUser: async function (userId) {
        return await notificationModel.find({
            user: userId,
            isRead: false,
            isDeleted: false
        }).sort({ createdAt: -1 })
    },
    MarkAsRead: async function (notificationId, userId) {
        let notification = await notificationModel.findOne({
            _id: notificationId,
            user: userId
        })
        if (!notification) {
            return { error: "notification khong ton tai", status: 404 }
        }
        notification.isRead = true;
        await notification.save()
        return { data: notification }
    },
    SendNotification: async function (senderId, senderName, title, content, targetType, targetId) {
        let targetUsers = [];
        if (targetType === 'all') {
            let users = await userModel.find({ isDeleted: false })
            targetUsers = users.map(function (u) { return u._id })
        } else if (targetType === 'class') {
            let students = await studentModel.find({ class: targetId, isDeleted: false }).populate('user')
            targetUsers = students.map(function (s) { return s.user._id })
        } else if (targetType === 'courseclass') {
            let enrollments = await enrollmentModel.find({ courseClass: targetId, isDeleted: false }).populate({
                path: 'student',
                populate: { path: 'user' }
            })
            targetUsers = enrollments.map(function (e) { return e.student.user._id })
        } else if (targetType === 'user') {
            targetUsers = [targetId]
        } else if (targetType === 'allteachers') {
            let teachers = await teacherModel.find({ isDeleted: false }).populate('user')
            targetUsers = teachers.filter(function (t) { return t.user && !t.user.isDeleted }).map(function (t) { return t.user._id })
        } else if (targetType === 'department') {
            let teachers = await teacherModel.find({ department: targetId, isDeleted: false }).populate('user')
            targetUsers = teachers.filter(function (t) { return t.user && !t.user.isDeleted }).map(function (t) { return t.user._id })
        }
        let count = 0;
        for (const userId of targetUsers) {
            let newNotif = new notificationModel({
                user: userId,
                title: title,
                content: content,
                senderName: senderName
            })
            await newNotif.save()
            count++
            let io = global._io;
            if (io) {
                io.to('notification_' + userId.toString()).emit('new_notification', newNotif)
            }
        }
        let alreadyReceived = targetUsers.some(function (uid) { return uid.toString() === senderId.toString() })
        if (!alreadyReceived) {
            let sentCopy = new notificationModel({
                user: senderId,
                title: '[Đã gửi] ' + title,
                content: content,
                senderName: senderName,
                isRead: true
            })
            await sentCopy.save()
        }
        return { message: 'Gui thanh cong ' + count + ' thong bao', count: count }
    },
    SoftDeleteNotification: async function (notificationId, userId) {
        let notification = await notificationModel.findOne({
            _id: notificationId,
            user: userId
        })
        if (!notification) {
            return { error: "notification khong ton tai", status: 404 }
        }
        notification.isDeleted = true;
        await notification.save()
        return { data: notification }
    }
}
