const mongoose = require('mongoose')

// Reuse one connection across requests. On Vercel each warm function instance
// keeps its module state, so this avoids reconnecting on every request.
const cached = global._mongooseConnection || (global._mongooseConnection = { promise: null })

const connectDB = async () => {
	if (mongoose.connection.readyState === 1) return
	if (!cached.promise) {
		cached.promise = mongoose
			.connect(process.env.MONOGO_URI)
			.then(() => console.log('Connected to MongoDB'))
			.catch(error => {
				cached.promise = null
				throw error
			})
	}
	await cached.promise
}

module.exports = { connectDB }
