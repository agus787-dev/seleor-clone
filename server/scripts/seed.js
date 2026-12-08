// Create an admin account and a regular user account in the local database.
// Usage: npm run seed   (safe to re-run: existing accounts are left unchanged)
require('dotenv').config()
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const userModel = require('../models/user.model')

const accounts = [
	{
		role: 'admin',
		fullName: 'Admin',
		email: process.env.SEED_ADMIN_EMAIL || 'admin@seleor.local',
		password: process.env.SEED_ADMIN_PASSWORD || 'admin12345',
	},
	{
		role: 'user',
		fullName: 'Test User',
		email: process.env.SEED_USER_EMAIL || 'user@seleor.local',
		password: process.env.SEED_USER_PASSWORD || 'user12345',
	},
]

const run = async () => {
	await mongoose.connect(process.env.MONOGO_URI)

	for (const { role, fullName, email, password } of accounts) {
		const existing = await userModel.findOne({ email })
		if (existing) {
			console.log(`${role} ${email} already exists; left unchanged`)
			continue
		}
		await userModel.create({ email, fullName, role, password: await bcrypt.hash(password, 10) })
		console.log(`Created ${role} ${email} / ${password}`)
	}

	await mongoose.disconnect()
}

run().catch(err => {
	console.error(err)
	process.exit(1)
})
