import { Request, Response } from "express"
import { User } from "../models/user"

// Create user
export const createUser = async (req: Request, res: Response, next: any) => {
    try {
        const { name, phone } = req.body
        const newUser = new User({ name, phone })
        await newUser.save()

        return res.status(201).json({ message: "User created successfully" })

	} catch (err: any) {
		next(err)
	}
}

// Get user by phone number
export const getUser = async (req: Request, res: Response, next: any) => {
    try {
        const { phone } = req.query
        if (!phone) return res.status(400).json({ error: "Phone number is required" })

        const user = await User
            .findOne({ phone })
            .lean()
            .exec()

        if (!user) return res.status(404).json({ error: "User not found" })

        return res.status(200).json({ user })

    } catch (err: any) {
        next(err)
    }
}

// Update user by ID
export const updateUser = async (req: Request, res: Response, next: any) => {
    try {
        const { id } = req.params
        const { name, phone } = req.body

        await User
            .findByIdAndUpdate(
                id,
                { name, phone },
                { new: true, select: { _id: 1 } })
            .lean()
            .exec()

        return res.status(200).json({ message: "User updated successfully" })

    } catch (err: any) {
        next(err)
    }
}
