let userModel = require('../schemas/users')
let teacherModel = require('../schemas/teachers')
let studentModel = require('../schemas/students')

module.exports = {
    CreateAnUser: async function (
        username, password, email, role, session,
        fullname, avatarUrl, status, loginCount) {
        let newUser = new userModel({
            username: username,
            password: password,
            email: email,
            fullName: fullname,
            avatarUrl: avatarUrl,
            status: status,
            role: role,
            loginCount: loginCount
        });
        await newUser.save({ session });
        return newUser;
    },
    FindUserByUsername: async function (username) {
        return await userModel.findOne({
            username: username,
            isDeleted: false
        })
    },
    FindUserByEmail: async function (email) {
        return await userModel.findOne({
            email: email,
            isDeleted: false
        })
    },
    FindUserByToken: async function (token) {
        return await userModel.findOne({
            forgotPasswordToken: token,
            isDeleted: false
        })
    },
    FindUserById: async function (id) {
        try {
            return await userModel.findOne({
                _id: id,
                isDeleted: false
            })
        } catch (error) {
            return false
        }
    },
    FindAllUsers: async function (filter) {
        return await userModel.find(filter)
    },
    FindTrashUsers: async function () {
        return await userModel.find({ isDeleted: true })
    },
    RestoreUser: async function (id) {
        let updatedItem = await userModel.findByIdAndUpdate(
            id,
            { isDeleted: false },
            { new: true }
        );
        return updatedItem
    },
    FindUserWithProfile: async function (id) {
        try {
            let user = await userModel.findOne({ _id: id, isDeleted: false });
            if (!user) return null
            let profileInfo = null;
            try {
                if (user.role === 'STUDENT') {
                    let student = await studentModel.findOne({ user: user._id, isDeleted: false }).populate('class');
                    if (student) {
                        profileInfo = {
                            fullName: student.fullName,
                            unitName: student.class ? student.class.name : null,
                            unitLabel: 'Lớp'
                        };
                    }
                } else if (user.role === 'TEACHER') {
                    let teacher = await teacherModel.findOne({ user: user._id, isDeleted: false }).populate('department');
                    if (teacher) {
                        profileInfo = {
                            fullName: teacher.fullName,
                            unitName: teacher.department ? teacher.department.name : null,
                            unitLabel: 'Khoa'
                        };
                    }
                }
            } catch (profileErr) {
                profileInfo = null;
            }
            let responseObj = user.toObject();
            responseObj.profileInfo = profileInfo;
            return responseObj
        } catch (error) {
            return false
        }
    },
    UpdateUser: async function (id, body) {
        let updatedItem = await userModel.findByIdAndUpdate(id, body, { new: true });
        return updatedItem
    },
    SoftDeleteUser: async function (id) {
        let user = await userModel.findOne({ _id: id, isDeleted: false })
        if (!user) {
            return { error: "id not found", status: 404 }
        }
        if (user.role === 'ADMIN') {
            return { error: "Khong the xoa tai khoan ADMIN", status: 400 }
        }
        let activeTeacher = await teacherModel.findOne({ user: id, isDeleted: false })
        if (activeTeacher) {
            return { error: "Khong the xoa. Tai khoan dang lien ket voi giao vien", status: 400 }
        }
        let activeStudent = await studentModel.findOne({ user: id, isDeleted: false })
        if (activeStudent) {
            return { error: "Khong the xoa. Tai khoan dang lien ket voi sinh vien", status: 400 }
        }
        user.isDeleted = true
        await user.save()
        return { data: user }
    }
}