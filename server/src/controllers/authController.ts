import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { User } from "../models/user"
import { generatePinFromPhone } from "../utils/pin"

const JWT_SECRET = process.env.JWT_SECRET as string
const PIN_SECRET = process.env.PIN_SECRET as string

export const signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, phone } = req.body
        if (!name || !phone) {
            return res.status(400).json({ error: "name and phone are required" })
        }

        const existing = await User
            .findOne({ phone })
            .select({ _id: 1 })
            .lean()
            .exec()

        if (existing) {
            return res.status(400).json({ error: "User with this phone already exists" })
        }

        const user = await User.create({ name, phone })

        generatePinFromPhone(phone, PIN_SECRET)

        return res.status(201).json({
            message: "User created successfully",
            user: { id: user._id, name: user.name, phone: user.phone },
        })

    } catch (err: any) {
        next(err)
    }
}

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { phone, pin } = req.body
        if (!phone || !pin) {
            return res.status(400).json({ error: "phone and pin are required" })
        }

        const user = await User
            .findOne({ phone })
            .select({ _id: 1 })
            .lean()
            .exec()

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" })
        }

        const expectedPin = generatePinFromPhone(phone, PIN_SECRET)
        if (pin !== expectedPin) {
            return res.status(401).json({ error: "Invalid credentials" })
        }

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" })

        return res.status(200).json({
            message: "Login successful",
            token,
            user: { id: user._id, name: user.name, phone: user.phone }
        })

    } catch (err: any) {
        next(err)
    }
}
