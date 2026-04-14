let subjectModel = require('../schemas/subjects')
module.exports = {
    CreateASubject: async function (name, subjectCode, credits) {
        let newItem = new subjectModel({
            name: name,
            subjectCode: subjectCode,
            credits: credits
        });
        await newItem.save();
        return newItem;
    },
    FindSubjectById: async function (id) {
        try {
            return await subjectModel.findOne({
                _id: id,
                isDeleted: false
            })
        } catch (error) {
            return false
        }
    },
    FindAllSubjects: async function (filter) {
        return await subjectModel.find(filter)
    },
    UpdateSubject: async function (id, body) {
        return await subjectModel.findByIdAndUpdate(
            id, body, { new: true }
        )
    },
    SoftDeleteSubject: async function (id) {
        let result = await subjectModel.findOne({
            isDeleted: false,
            _id: id
        });
        if (!result) return null
        result.isDeleted = true
        await result.save()
        return result
    }
}
