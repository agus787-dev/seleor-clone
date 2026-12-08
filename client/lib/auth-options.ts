import { axiosClient } from '@/http/axios'
import { ReturnActionType } from '@/types'
import { NextAuthOptions } from 'next-auth'
import jwt from 'jsonwebtoken'
import Credentials from 'next-auth/providers/credentials'

export const authOptions: NextAuthOptions = {
	providers: [
		Credentials({
			name: 'Credentials',
			credentials: { loginToken: { label: 'Login token', type: 'text' } },
			async authorize(credentials) {
				// Only accept a token the API issued after checking the password or sign-up
				if (!credentials?.loginToken) return null
				let userId: string
				try {
					const payload = jwt.verify(credentials.loginToken, process.env.JWT_SECRET!) as { userId?: string; purpose?: string }
					if (payload.purpose !== 'login' || !payload.userId) return null
					userId = payload.userId
				} catch {
					return null
				}
				const { data } = await axiosClient.get<ReturnActionType>(`/api/user/profile/${userId}`)
				if (!data?.user) return null
				return JSON.parse(JSON.stringify({ email: data.user.email, name: data.user._id }))
			},
		}),
	],
	callbacks: {
		async session({ session }) {
			const { data } = await axiosClient.get<ReturnActionType>(`/api/user/profile/${session.user?.name}`)
			session.currentUser = data.user
			return session
		},
	},
	session: { strategy: 'jwt' },
	jwt: { secret: process.env.JWT_SECRET },
	secret: process.env.NEXT_AUTH_SECRET,
}
