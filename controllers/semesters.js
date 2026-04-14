let semesterModel = require('../schemas/semesters')
module.exports = {
    CreateASemester: async function (name, startDate, endDate) {
        let newItem = new semesterModel({
            name: name,
            startDate: startDate,
            endDate: endDate
        });
        await newItem.save();
        return newItem;
    },
    FindSemesterById: async function (id) {
        try {
            return await semesterModel.findOne({
                _id: id,
                isDeleted: false
            })
        } catch (error) {
            return false
        }
    },
    FindAllSemesters: async function (filter) {
        return await semesterModel.find(filter)
    },
    UpdateSemester: async function (id, body) {
        return await semesterModel.findByIdAndUpdate(
            id, body, { new: true }
        )
    },
    SoftDeleteSemester: async function (id) {
        let result = await semesterModel.findOne({
            isDeleted: false,
            _id: id
        });
        if (!result) return null
        result.isDeleted = true
        await result.save()
        return result
    }
}
