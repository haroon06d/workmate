import User from "../models/User.js"

export const getUsers = async (req, res) => {
	try {
		const users = await User.find()
		res.json(users)
	} catch (err) {
		res.status(500).json({ error: err.message })
	}
}

export const createUser = async (req, res) => {
	try {
		const { name, phone } = req.body
		const user = new User({ name, phone })
		await user.save()
		res.status(201).json(user)
	} catch (err) {
		res.status(400).json({ error: err.message })
	}
}
