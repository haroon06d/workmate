import mongoose, { Schema, Document, Types } from "mongoose"

export interface WorkDatesDocument extends Document {
    workId: Types.ObjectId
    deadline: Date
    chosenDates: Date[]
}

const workDatesSchema = new Schema<WorkDatesDocument>(
    {
        workId: { type: Schema.Types.ObjectId, ref: "work", required: true, index: true },
        deadline: { type: Date },
        chosenDates: { type: [Date], default: [] }
    },
    { versionKey: false }
)

export const WorkDates = mongoose.model<WorkDatesDocument>("workDates", workDatesSchema, "workDates")
