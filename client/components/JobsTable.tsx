'use client';

import useSWR from 'swr';
import { useState, useMemo } from 'react';

const fetcher = (url: string) => fetch(url).then(r => r.json());

type Job = {
	_id: string;
	jobId: string;
	title: string;
	company: string;
	location: string;
	description: string;
	postedAt: string;
	sourceUrl: string;
	lastUpdated: string;
};

export default function JobsTable(){
	const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
	const [searchQuery, setSearchQuery] = useState('');
	const [sortBy, setSortBy] = useState<'date' | 'title' | 'company'>('date');
	
	const { data, isLoading, error } = useSWR<{jobs: Job[]}>(`${api}/api/jobs?limit=500`, fetcher, { refreshInterval: 30000 });

	const filteredAndSortedJobs = useMemo(() => {
		if (!data?.jobs) return [];
		
		let filtered = data.jobs;
		
		if (searchQuery) {
			const query = searchQuery.toLowerCase();
			filtered = filtered.filter(job => 
				job.title?.toLowerCase().includes(query) ||
				job.company?.toLowerCase().includes(query) ||
				job.location?.toLowerCase().includes(query) ||
				job.description?.toLowerCase().includes(query)
			);
		}
		
		const sorted = [...filtered].sort((a, b) => {
			switch (sortBy) {
				case 'title':
					return (a.title || '').localeCompare(b.title || '');
				case 'company':
					return (a.company || '').localeCompare(b.company || '');
				case 'date':
				default:
					return new Date(b.lastUpdated || 0).getTime() - new Date(a.lastUpdated || 0).getTime();
			}
		});
		
		return sorted;
	}, [data?.jobs, searchQuery, sortBy]);

	return (
		<div className="card">
			<div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
					<div>
						<h2 className="text-2xl font-bold text-gray-900">Job Listings</h2>
						<p className="text-sm text-gray-500 mt-1 font-medium">
							{data?.jobs ? (
								<>
									{filteredAndSortedJobs.length === 0 ? (
										<span>No jobs to display</span>
									) : (
										<span>
											Showing <span className="font-bold text-gray-900">{filteredAndSortedJobs.length}</span> of{' '}
											<span className="font-bold text-gray-900">{data.jobs.length}</span> job{data.jobs.length !== 1 ? 's' : ''}
											{searchQuery && ` (filtered from ${data.jobs.length} total)`}
										</span>
									)}
								</>
							) : (
								'Loading jobs...'
							)}
						</p>
					</div>
					<div className="flex gap-3">
						<div className="relative flex-1 sm:flex-initial">
							<input
								type="text"
								placeholder="Search jobs..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="input-field pl-10"
							/>
							<svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
							</svg>
						</div>
						<select
							value={sortBy}
							onChange={(e) => setSortBy(e.target.value as 'date' | 'title' | 'company')}
							className="input-field"
						>
							<option value="date">Sort by Date</option>
							<option value="title">Sort by Title</option>
							<option value="company">Sort by Company</option>
						</select>
					</div>
				</div>
			</div>
			<div className="overflow-x-auto">
				{error && (
					<div className="p-6 text-center text-red-600">
						<p>Failed to load jobs. Please try again later.</p>
					</div>
				)}
				{!error && (
					<div className="divide-y divide-gray-200">
						{isLoading && (
							<div className="p-8 text-center text-gray-500">
								<div className="flex items-center justify-center">
									<svg className="animate-spin h-5 w-5 text-gray-400 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
										<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
										<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
									</svg>
									Loading jobs...
								</div>
							</div>
						)}
						{!isLoading && filteredAndSortedJobs.length === 0 && (
							<div className="p-12 text-center">
								<div className="max-w-md mx-auto">
									<div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
										<svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
										</svg>
									</div>
									<h3 className="text-lg font-semibold text-gray-900 mb-2">
										{searchQuery ? 'No jobs match your search' : 'No jobs found'}
									</h3>
									<p className="text-gray-600 mb-4">
										{searchQuery 
											? 'Try adjusting your search terms to find more results.' 
											: 'Start an import to fetch jobs from XML feeds.'}
									</p>
									{!searchQuery && (
										<a
											href="/imports"
											className="btn-primary inline-flex items-center gap-2"
										>
											<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
											</svg>
											Go to Import History
										</a>
									)}
								</div>
							</div>
						)}
						{!isLoading && filteredAndSortedJobs.map((job) => (
							<div key={job._id || job.jobId} className="p-6 hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-transparent transition-all duration-200 border-b border-gray-50">
								<div className="flex items-start justify-between gap-4">
									<div className="flex-1 min-w-0">
										<div className="flex items-start gap-3">
											<div className="flex-1">
												<h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
													{job.title || 'Untitled Position'}
												</h3>
												<div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mb-2">
													{job.company && (
														<span className="flex items-center gap-1">
															<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
																<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
															</svg>
															{job.company}
														</span>
													)}
													{job.location && (
														<span className="flex items-center gap-1">
															<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
																<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
																<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
															</svg>
															{job.location}
														</span>
													)}
													{job.postedAt && (
														<span className="flex items-center gap-1">
															<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
																<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
															</svg>
															Posted: {new Date(job.postedAt).toLocaleDateString()}
														</span>
													)}
												</div>
												{job.description && (
													<p className="text-sm text-gray-700 line-clamp-2 mb-3">
														{job.description.replace(/<[^>]*>/g, '').substring(0, 200)}
														{job.description.length > 200 ? '...' : ''}
													</p>
												)}
												<div className="flex items-center gap-4 text-xs text-gray-500">
													<span>Updated: {new Date(job.lastUpdated || job.postedAt || Date.now()).toLocaleString()}</span>
													{job.jobId && <span className="font-mono">ID: {String(job.jobId)}</span>}
												</div>
											</div>
										</div>
									</div>
									{job.sourceUrl && (
										<a
											href={job.sourceUrl}
											target="_blank"
											rel="noreferrer"
											className="btn-primary flex items-center gap-2 whitespace-nowrap"
										>
											View Job
											<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
											</svg>
										</a>
									)}
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

