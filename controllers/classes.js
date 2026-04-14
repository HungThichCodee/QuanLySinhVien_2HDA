let classModel = require('../schemas/classes')
module.exports = {
    CreateAClass: async function (name, department, session) {
        let newItem = new classModel({
            name: name,
            department: department
        });
        await newItem.save({ session });
        return newItem;
    },
    FindClassById: async function (id) {
        try {
            return await classModel.findOne({
                _id: id,
                isDeleted: false
            }).populate('department')
        } catch (error) {
            return false
        }
    },
    FindClassesByDepartment: async function (departmentId) {
        return await classModel.find({
            department: departmentId,
            isDeleted: false
        }).populate('department')
    },
    FindAllClasses: async function (filter) {
        return await classModel.find(filter).populate('department')
    },
    FindTrashClasses: async function () {
        return await classModel.find({ isDeleted: true }).populate('department')
    },
    RestoreClass: async function (id) {
        let updatedItem = await classModel.findByIdAndUpdate(
            id,
            { isDeleted: false },
            { new: true }
        );
        if (!updatedItem) return null
        await updatedItem.populate('department')
        return updatedItem
    },
    UpdateClass: async function (id, body) {
        return await classModel.findByIdAndUpdate(
            id, body, { new: true }
        )
    },
    SoftDeleteClass: async function (id) {
        let result = await classModel.findOne({
            isDeleted: false,
            _id: id
        });
        if (!result) return null
        result.isDeleted = true
        await result.save()
        return result
    }
}
