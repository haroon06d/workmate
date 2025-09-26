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
                for (const amt of amount) {
                    const payment = new Payment({
                        workId: newWork._id,
                        amount: amt
                    })
                    await payment.save()
                }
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
