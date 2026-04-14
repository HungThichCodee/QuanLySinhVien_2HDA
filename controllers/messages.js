let userModel = require('../schemas/users')
let messageModel = require('../schemas/messages')
let teacherModel = require('../schemas/teachers')
let studentModel = require('../schemas/students')
let enrollmentModel = require('../schemas/enrollments')
let courseclassModel = require('../schemas/courseclasses')

module.exports = {
    SendMessage: async function (senderId, receiverId, textContent, fileData) {
        let getUser = await userModel.findById(receiverId);
        if (!getUser) {
            return { error: 'user khong ton tai', status: 404 }
        }
        let messageConfig = {};
        if (fileData) {
            messageConfig.type = 'file';
            messageConfig.text = fileData.path
        } else {
            messageConfig.type = 'text';
            messageConfig.text = textContent
        }
        let newMess = new messageModel({
            from: senderId,
            to: receiverId,
            messageContent: messageConfig
        })
        await newMess.save();
        let io = global._io;
        if (io) {
            io.to('notification_' + receiverId.toString()).emit('new_message', {
                from: senderId,
                message: newMess
            })
        }
        return { data: newMess }
    },
    GetContacts: async function (currentUser) {
        let contacts = [];

        if (currentUser.role === 'ADMIN') {
            contacts = await userModel.find({ isDeleted: false, _id: { $ne: currentUser._id } });
        } else if (currentUser.role === 'TEACHER') {
            let admins = await userModel.find({ role: 'ADMIN', isDeleted: false });
            contacts.push(...admins);

            let teacher = await teacherModel.findOne({ user: currentUser._id, isDeleted: false });
            if (teacher) {
                let courseClasses = await courseclassModel.find({ teacher: teacher._id, isDeleted: false });
                let ccIds = courseClasses.map(function (cc) { return cc._id });

                let enrollments = await enrollmentModel.find({ courseClass: { $in: ccIds }, isDeleted: false }).populate({
                    path: 'student',
                    populate: { path: 'user' }
                });

                let studentUserIds = new Set();
                enrollments.forEach(function (e) {
                    if (e.student && e.student.user) {
                        studentUserIds.add(e.student.user._id.toString());
                    }
                });

                let studentsUsers = await userModel.find({ _id: { $in: Array.from(studentUserIds) }, isDeleted: false });
                contacts.push(...studentsUsers);
            }
        } else if (currentUser.role === 'STUDENT') {
            let student = await studentModel.findOne({ user: currentUser._id, isDeleted: false });
            if (student) {
                let enrollments = await enrollmentModel.find({ student: student._id, isDeleted: false }).populate('courseClass');
                let teacherIds = new Set();
                enrollments.forEach(function (e) {
                    if (e.courseClass && e.courseClass.teacher) {
                        teacherIds.add(e.courseClass.teacher.toString());
                    }
                });

                let teachers = await teacherModel.find({ _id: { $in: Array.from(teacherIds) }, isDeleted: false }).populate('user');
                let teacherUserIds = new Set();
                teachers.forEach(function (t) {
                    if (t.user && t.user._id) {
                        teacherUserIds.add(t.user._id.toString());
                    } else if (t.user) {
                        teacherUserIds.add(t.user.toString());
                    }
                });

                let teacherUsers = await userModel.find({ _id: { $in: Array.from(teacherUserIds) }, isDeleted: false });
                contacts.push(...teacherUsers);
            }
        }

        let uniqueContactsMap = new Map();
        for (let u of contacts) {
            if (u._id.toString() !== currentUser._id.toString()) {
                uniqueContactsMap.set(u._id.toString(), u);
            }
        }
        return Array.from(uniqueContactsMap.values())
    },
    GetConversation: async function (user01, user02) {
        let getUser = await userModel.findById(user02);
        if (!getUser) {
            return { error: 'user khong ton tai', status: 404 }
        }
        let messages = await messageModel.find({
            $or: [{
                from: user01,
                to: user02
            }, {
                to: user01,
                from: user02
            }]
        }).sort({
            createdAt: 1
        })
        return { data: messages }
    },
    GetRecentChats: async function (userId) {
        let messages = await messageModel.find({
            $or: [{
                from: userId
            }, {
                to: userId
            }]
        }).sort({
            createdAt: -1
        })
        let messsageMap = new Map();
        for (const message of messages) {
            let user02 = userId.toString() == message.from.toString() ? message.to.toString() : message.from.toString();
            if (!messsageMap.has(user02)) {
                messsageMap.set(user02, message)
            }
        }

        let userIdsToFetch = Array.from(messsageMap.keys());
        let usersFullInfo = await userModel.find({ _id: { $in: userIdsToFetch } });
        let userProfileMap = new Map();
        for (let u of usersFullInfo) {
            userProfileMap.set(u._id.toString(), u);
        }

        let result = [];
        messsageMap.forEach(function (value, key) {
            result.push({
                user: userProfileMap.get(key) || key,
                message: value
            })
        })
        return result
    }
}
