import { Request, Response } from "express"
import { Client } from "../models/client"
import { Work } from "../models/work"
import { Payment } from "../models/payment"
import { WorkDates } from "../models/date"

// Check client
export const checkClient = async (req: Request, res: Response, next: any) => {
    try {
        const { businessId, phone } = req.body

        const client = await Client
            .findOne({ businessId, phone })
            .lean()
            .exec()

        if (!client) {
            return res.status(404).json({ message: "Client not found" })
        }

        return res.status(200).json({ client })

    } catch (err: any) {
        next(err)
    }
}

// Create work
export const createWork = async (req: Request, res: Response, next: any) => {
    try {
        const {
            businessId,
            clientId,
            name,
            phone,
            description,
            estimatedPayment,
            status,
            amount,
            deadline,
            chosenDates
        } = req.body

        let finalClientId = clientId

        if (!clientId) {
            const client = new Client({ businessId, name, phone })
            await client.save()
            finalClientId = client._id
        }

        const newWork = new Work({
            businessId,
            clientId: finalClientId,
            description,
            estimatedPayment,
            status
        })
        await newWork.save()

        if (amount !== undefined) {
            if (Array.isArray(amount)) {
                const bulkOps = amount.map(amt => ({
                    insertOne: {
                        document: {
                            workId: newWork._id,
                            amount: amt
                        }
                    }
                }))
                await Payment.bulkWrite(bulkOps)
            } else {
                const payment = new Payment({
                    workId: newWork._id,
                    amount
                })
                await payment.save()
            }
        }

        if (deadline || (chosenDates && chosenDates.length > 0)) {
            const workDates = new WorkDates({
                workId: newWork._id,
                deadline,
                chosenDates
            })
            await workDates.save()
        }

        return res.status(201).json({ message: "Work created successfully" })

    } catch (err: any) {
        next(err)
    }
}

// Get work
export const getWork = async (req: Request, res: Response, next: any) => {
    try {
        const { id } = req.params
        if (!id) return res.status(400).json({ error: "workId is required" })

        const work = await Work
            .findById(id)
            .lean()
            .exec()

        if (!work) return res.status(404).json({ error: "Work not found" })

        const client = await Client
            .findById(work.clientId)
            .lean()
            .exec()

        const payments = await Payment
            .find({ workId: work._id })
            .lean()
            .exec()

        const workDates = await WorkDates
            .findOne({ workId: work._id })
            .lean()
            .exec()

        return res.status(200).json({
            work,
            client,
            payments,
            workDates
        })

    } catch (err: any) {
        next(err)
    }
}

// Delete work
export const deleteWork = async (req: Request, res: Response, next: any) => {
    try {
        const { id } = req.params
        if (!id) return res.status(400).json({ error: "workId is required" })

        await Work
            .findByIdAndDelete(id)
            .lean()
            .exec()

        await Payment
            .deleteMany({ workId: id })
            .lean()
            .exec()

        await WorkDates
            .deleteOne({ workId: id })
            .lean()
            .exec()

        return res.status(200).json({ message: "Work and related records deleted successfully" })

    } catch (err: any) {
        next(err)
    }
}

// Get completed works with pending payments
export const getPendingPaymentWorks = async (req: Request, res: Response, next: any) => {
    try {
        const paymentPendingWorks = await Work.aggregate([
            { $match: { status: "completed" } },
            {
                $lookup: {
                    from: "payments",
                    localField: "_id",
                    foreignField: "workId",
                    as: "payments"
                }
            },
            {
                $addFields: {
                    pendingAmount: {
                        $subtract: ["$estimatedPayment", { $sum: "$payments.amount" }]
                    }
                }
            },
            {
                $match: {
                    $expr: { $gt: ["$pendingAmount", 0] }
                }
            },
            {
                $lookup: {
                    from: "clients",
                    localField: "clientId",
                    foreignField: "_id",
                    as: "client"
                }
            },
            { $unwind: "$client" },
            {
                $project: {
                    _id: 0,
                    clientName: "$client.name",
                    clientPhone: "$client.phone",
                    description: 1,
                    status: 1,
                    estimatedPayment: 1,
                    pendingAmount: 1
                }
            }
        ])

        return res.status(200).json(paymentPendingWorks)

    } catch (err: any) {
        next(err)
    }
}

// Get all works
export const getAllWorks = async (req: Request, res: Response, next: any) => {
    try {
        const { status, paymentState } = req.query
        const pipeline: any[] = []

        if (status) {
            pipeline.push({ $match: { status } })
        }

        if (paymentState) {
            pipeline.push({
                $lookup: {
                    from: "payments",
                    localField: "_id",
                    foreignField: "workId",
                    as: "payments"
                }
            })
            pipeline.push({
                $addFields: {
                    totalPaid: { $sum: "$payments.amount" },
                    pendingAmount: { $subtract: ["$estimatedPayment", { $sum: "$payments.amount" }] }
                }
            })

            if (paymentState === "fully paid") {
                pipeline.push({ $match: { $expr: { $eq: ["$pendingAmount", 0] } } })
            } else if (paymentState === "partly paid") {
                pipeline.push({ $match: { $expr: { $and: [{ $gt: ["$totalPaid", 0] }, { $gt: ["$pendingAmount", 0] }] } } })
            } else if (paymentState === "unpaid") {
                pipeline.push({ $match: { $expr: { $eq: ["$totalPaid", 0] } } })
            }
        }

        pipeline.push({
            $lookup: {
                from: "clients",
                localField: "clientId",
                foreignField: "_id",
                as: "client"
            }
        })
        pipeline.push({ $unwind: { path: "$client", preserveNullAndEmptyArrays: true } })

        pipeline.push({
            $lookup: {
                from: "workDates",
                localField: "_id",
                foreignField: "workId",
                as: "dates"
            }
        })
        pipeline.push({
            $addFields: {
                latestChosenDate: { $max: "$dates.chosenDates" }
            }
        })

        pipeline.push({ $sort: { latestChosenDate: -1 } })

        const projection: any = {
            clientName: "$client.name",
            clientPhone: "$client.phone",
            description: 1,
            status: 1,
            estimatedPayment: 1
        }

        pipeline.push({ $project: projection })

        const works = await Work.aggregate(pipeline)
        return res.status(200).json(works)

    } catch (err: any) {
        next(err)
    }
}

// Get works by client name or phone
export const getWorksByClient = async (req: Request, res: Response, next: any) => {
    try {
        const { query } = req.query
        if (!query) {
            return res.status(400).json({ error: "name or phone is required " })
        }

        let match: any = {}

        if (/^\d+$/.test(String(query))) {
            match.phone = { $regex: query }
        } else {
            match.name = { $regex: query, $options: "i" }
        }

        const clients = await Client.aggregate([
            { $match: match },
            {
                $lookup: {
                    from: "works",
                    localField: "_id",
                    foreignField: "clientId",
                    as: "works"
                }
            },
            {
                $project: {
                    name: 1,
                    phone: 1,
                    works: {
                        description: 1,
                        status: 1,
                        estimatedPayment: 1
                    }
                }
            }
        ])

        return res.status(200).json(clients)

    } catch (err: any) {
        next(err)
    }
}