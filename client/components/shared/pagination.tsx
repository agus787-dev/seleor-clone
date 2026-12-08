'use client'

import { FC } from 'react'
import { Button } from '../ui/button'
import { useRouter, useSearchParams } from 'next/navigation'
import { formUrlQuery } from '@/lib/utils'

interface Props {
	pageNumber: number
	isNext: boolean
	totalPages?: number
}

// First page, last page and the pages next to the current one; '...' marks a gap.
// A gap of a single page shows that page instead of '...'.
const getPageItems = (current: number, total: number): (number | '...')[] => {
	const pages = Array.from(new Set([1, current - 1, current, current + 1, total]))
		.filter(page => page >= 1 && page <= total)
		.sort((a, b) => a - b)

	const items: (number | '...')[] = []
	let previous = 0
	for (const page of pages) {
		if (page - previous === 2) items.push(previous + 1)
		else if (page - previous > 2) items.push('...')
		items.push(page)
		previous = page
	}
	return items
}

const Pagination: FC<Props> = ({ isNext, pageNumber, totalPages }) => {
	const router = useRouter()
	const searchParams = useSearchParams()

	const total = Math.max(totalPages ?? (isNext ? pageNumber + 1 : pageNumber), pageNumber)

	const goToPage = (page: number) => {
		const newUrl = formUrlQuery({
			key: 'page',
			params: searchParams.toString(),
			value: page.toString(),
		})
		router.push(newUrl)
	}

	if (total <= 1) return null

	return (
		<div className='flex w-full items-center justify-center gap-2 mt-4'>
			<Button size={'sm'} onClick={() => goToPage(pageNumber - 1)} disabled={pageNumber === 1}>
				Prev
			</Button>
			{getPageItems(pageNumber, total).map((item, index) =>
				item === '...' ? (
					<span key={`gap-${index}`} className='px-1 text-muted-foreground'>
						...
					</span>
				) : (
					<Button
						key={item}
						size={'sm'}
						variant={item === pageNumber ? 'default' : 'outline'}
						onClick={() => item !== pageNumber && goToPage(item)}
						aria-current={item === pageNumber ? 'page' : undefined}
					>
						{item}
					</Button>
				)
			)}
			<Button size={'sm'} onClick={() => goToPage(pageNumber + 1)} disabled={!isNext}>
				Next
			</Button>
		</div>
	)
}

export default Pagination
