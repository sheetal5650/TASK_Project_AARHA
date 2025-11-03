'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function Page(){
	const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
	const { data: jobsData, error: jobsError, isLoading: jobsLoading } = useSWR<{jobs: any[]}>(`${api}/api/jobs?limit=100`, fetcher);
	const { data: logsData, error: logsError, isLoading: logsLoading, mutate: refreshLogs } = useSWR<{logs: any[]}>(`${api}/api/import/logs`, fetcher);
	const [isStartingImport, setIsStartingImport] = useState(false);

	const totalJobs = jobsData?.jobs?.length || 0;
	const recentLogs = logsData?.logs || [];
	const lastImport = recentLogs[0];
	const totalImported = recentLogs.reduce((sum: number, log: any) => sum + (log.newJobs || 0) + (log.updatedJobs || 0), 0);

	const handleStartImport = async () => {
		setIsStartingImport(true);
		try {
			const res = await fetch(`${api}/api/import/start`, { 
				method: 'POST',
				headers: { 'Content-Type': 'application/json' }
			});
			if (!res.ok) throw new Error('Failed to start import');
			// Refresh data after a delay
			setTimeout(() => {
				refreshLogs();
			}, 2000);
		} catch (err) {
			alert('Failed to start import. Please check the server logs.');
			console.error(err);
		} finally {
			setIsStartingImport(false);
		}
	};

	return (
		<div className="space-y-8 animate-in fade-in duration-500">
			<div>
				<div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
					<div className="flex-1">
						<h1 className="text-5xl font-extrabold text-gray-900 mb-4 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text">
							Welcome to Artha Job Importer
						</h1>
						<p className="text-lg text-gray-600 leading-relaxed">
							Monitor and manage XML feed imports for job listings. Track import history and browse imported jobs with real-time updates.
						</p>
					</div>
					{(jobsError || logsError) && (
						<div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 shadow-sm">
							<div className="flex items-center gap-2">
								<svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
								</svg>
								<p className="text-sm font-medium text-red-800">API connection issue. Check if server is running on port 4000.</p>
							</div>
						</div>
					)}
				</div>
				{totalJobs === 0 && !jobsLoading && recentLogs.length === 0 && !logsLoading && (
					<div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 shadow-sm">
						<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
							<div className="flex-1">
								<div className="flex items-center gap-2 mb-2">
									<svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
									</svg>
									<p className="text-blue-900 font-semibold">No data yet. Start your first import to fetch job listings.</p>
								</div>
								<p className="text-blue-700 text-sm">Click the button to begin importing jobs from XML feeds.</p>
							</div>
							<button
								onClick={handleStartImport}
								disabled={isStartingImport}
								className="btn-success flex items-center gap-2 whitespace-nowrap"
							>
								{isStartingImport ? (
									<>
										<svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
											<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
											<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
										</svg>
										Starting...
									</>
								) : (
									<>
										<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
										</svg>
										Start First Import
									</>
								)}
							</button>
						</div>
					</div>
				)}
			</div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<div className="card card-hover p-6 bg-gradient-to-br from-blue-50 to-white border-blue-100">
					<div className="flex items-center justify-between">
						<div className="flex-1">
							<p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Jobs</p>
							<p className="text-4xl font-bold text-gray-900 mt-3 mb-1">{totalJobs > 0 ? totalJobs.toLocaleString() : '—'}</p>
							{jobsLoading && (
								<p className="text-xs text-gray-400">Loading...</p>
							)}
						</div>
						<div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
							<svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
							</svg>
						</div>
					</div>
				</div>

				<div className="card card-hover p-6 bg-gradient-to-br from-green-50 to-white border-green-100">
					<div className="flex items-center justify-between">
						<div className="flex-1">
							<p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Imported</p>
							<p className="text-4xl font-bold text-gray-900 mt-3 mb-1">{totalImported > 0 ? totalImported.toLocaleString() : '—'}</p>
							{logsLoading && (
								<p className="text-xs text-gray-400">Loading...</p>
							)}
						</div>
						<div className="p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
							<svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
						</div>
					</div>
				</div>

				<div className="card card-hover p-6 bg-gradient-to-br from-purple-50 to-white border-purple-100">
					<div className="flex items-center justify-between">
						<div className="flex-1">
							<p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Recent Imports</p>
							<p className="text-4xl font-bold text-gray-900 mt-3 mb-1">{recentLogs.length}</p>
							{lastImport && (
								<p className="text-xs text-gray-500 mt-1 font-medium">
									Last: {new Date(lastImport.importDateTime).toLocaleDateString()}
								</p>
							)}
						</div>
						<div className="p-4 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg">
							<svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
						</div>
					</div>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Link href="/imports" className="card card-hover p-6 group">
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<div className="flex items-center gap-3 mb-3">
								<div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md group-hover:shadow-lg transition-all duration-200">
									<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
									</svg>
								</div>
								<h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
									Import History
								</h3>
							</div>
							<p className="text-gray-600 text-sm leading-relaxed">
								View detailed logs of all XML feed imports, track success rates, and monitor job updates.
							</p>
						</div>
						<svg className="w-6 h-6 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-200 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
						</svg>
					</div>
				</Link>

				<Link href="/jobs" className="card card-hover p-6 group">
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<div className="flex items-center gap-3 mb-3">
								<div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg shadow-md group-hover:shadow-lg transition-all duration-200">
									<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
									</svg>
								</div>
								<h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
									Browse Jobs
								</h3>
							</div>
							<p className="text-gray-600 text-sm leading-relaxed">
								Explore all imported job listings, search by keyword, and filter by company or location.
							</p>
						</div>
						<svg className="w-6 h-6 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all duration-200 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
						</svg>
					</div>
				</Link>
			</div>

			{lastImport && (
				<div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 border border-blue-200 rounded-xl p-6 shadow-sm">
					<div className="flex items-center gap-2 mb-4">
						<svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<h3 className="text-lg font-bold text-blue-900">Last Import Summary</h3>
					</div>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
						<div className="bg-white/60 rounded-lg p-3 border border-blue-100">
							<p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">File</p>
							<p className="font-medium text-blue-900 truncate text-sm" title={lastImport.fileName}>{lastImport.fileName}</p>
						</div>
						<div className="bg-white/60 rounded-lg p-3 border border-blue-100">
							<p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">Total Fetched</p>
							<p className="font-bold text-blue-900 text-lg">{lastImport.totalFetched || 0}</p>
						</div>
						<div className="bg-white/60 rounded-lg p-3 border border-blue-100">
							<p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">New Jobs</p>
							<p className="font-bold text-green-700 text-lg">{lastImport.newJobs || 0}</p>
						</div>
						<div className="bg-white/60 rounded-lg p-3 border border-blue-100">
							<p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">Updated Jobs</p>
							<p className="font-bold text-yellow-700 text-lg">{lastImport.updatedJobs || 0}</p>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}


