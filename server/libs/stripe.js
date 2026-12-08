// Stripe is optional: without STRIPE_SECRET_KEY the app runs with Stripe payments turned off.
const key = process.env.STRIPE_SECRET_KEY
const stripe = key ? require('stripe')(key) : null

if (!stripe) console.log('STRIPE_SECRET_KEY not set: Stripe payments are disabled.')

module.exports = { stripe }
