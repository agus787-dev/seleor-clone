const userModel = require('../models/user.model')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

// Short-lived proof that this user just passed the password (or sign-up) check.
// The client exchanges it for a NextAuth session; a bare userId is not accepted.
const createLoginToken = userId => jwt.sign({ userId: userId.toString(), purpose: 'login' }, process.env.JWT_SECRET, { expiresIn: '2m' })

// Never send the password hash to the client
const toSafeUser = user => {
	const { password, ...safeUser } = user.toObject()
	return safeUser
}

class AuthController {
	async login(req, res, next) {
		try {
			const { email, password } = req.body

			const user = await userModel.findOne({ email })
			if (!user) return res.json({ failure: 'User not found' })

			const isValidPassword = await bcrypt.compare(password, user.password)
			if (!isValidPassword) return res.json({ failure: 'Password is incorrect' })

			if (user.isDeleted) return res.json({ failure: `User is deleted at ${user.deletedAt.toLocaleString()}` })

			return res.json({ user: toSafeUser(user), loginToken: createLoginToken(user._id) })
		} catch (error) {
			next(error)
		}
	}
	async register(req, res, next) {
		try {
			const { email, password, fullName } = req.body

			const user = await userModel.findOne({ email })
			if (user) return res.json({ failure: 'User already exists' })

			const hashedPassword = await bcrypt.hash(password, 10)
			const newUser = await userModel.create({ email, password: hashedPassword, fullName })

			return res.json({ user: toSafeUser(newUser), loginToken: createLoginToken(newUser._id) })
		} catch (error) {
			next(error)
		}
	}
}

module.exports = new AuthController()
