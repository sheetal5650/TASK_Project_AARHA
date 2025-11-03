'use client';

import useSWR from 'swr';
import { useState } from 'react';

const fetcher = (url: string) => fetch(url).then(r => r.json());

type Log = {
	fileName: string;
	importDateTime: string;
	totalFetched: number;
	totalImported: number;
	newJobs: number;
	updatedJobs: number;
	failedJobs: number;
};

export default function ImportTable(){
	const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
	const { data, isLoading, error, mutate } = useSWR<{logs: Log[]}>(`${api}/api/import/logs`, fetcher, { refreshInterval: 15000 });
	const [isStarting, setIsStarting] = useState(false);

	const handleStartImport = async () => {
		setIsStarting(true);
		try {
			const res = await fetch(`${api}/api/import/start`, { 
				method:'POST', 
				headers:{'Content-Type':'application/json'} 
			});
			if (!res.ok) throw new Error('Failed to start import');
			mutate();
		} catch (err) {
			alert('Failed to start import. Please try again.');
			console.error(err);
		} finally {
			setIsStarting(false);
		}
	};

	return (
		<div className="card">
			<div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200">
				<div>
					<h2 className="text-2xl font-bold text-gray-900">Import History</h2>
					<p className="text-sm text-gray-500 mt-1">Monitor XML feed import runs and their status</p>
				</div>
				<button
					className="btn-success flex items-center gap-2"
					onClick={handleStartImport}
					disabled={isStarting}
				>
					{isStarting ? (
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
							Start Import
						</>
					)}
				</button>
			</div>
			<div className="overflow-x-auto">
				{error && (
					<div className="p-6 text-center text-red-600">
						<p>Failed to load import history. Please try again later.</p>
					</div>
				)}
				{!error && (
					<table className="min-w-full divide-y divide-gray-200">
						<thead className="bg-gradient-to-r from-gray-50 to-gray-100">
							<tr>
								<th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">File Name</th>
								<th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Import Date</th>
								<th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Total</th>
								<th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">New</th>
								<th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Updated</th>
								<th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Failed</th>
							</tr>
						</thead>
						<tbody className="bg-white divide-y divide-gray-100">
							{isLoading && (
								<tr>
									<td className="px-6 py-8 text-center text-gray-500" colSpan={6}>
										<div className="flex items-center justify-center">
											<svg className="animate-spin h-5 w-5 text-gray-400 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
												<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
												<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
											</svg>
											Loading import history...
										</div>
									</td>
								</tr>
							)}
							{!isLoading && data?.logs && data.logs.length === 0 && (
								<tr>
									<td className="px-6 py-8 text-center text-gray-500" colSpan={6}>
										No import history found. Start an import to see results here.
									</td>
								</tr>
							)}
							{!isLoading && data?.logs?.map((l, idx)=> (
								<tr key={idx} className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-transparent transition-all duration-200 border-b border-gray-50">
									<td className="px-6 py-4">
										<a 
											href={l.fileName} 
											className="text-blue-600 hover:text-blue-800 hover:underline font-mono text-xs break-all transition-colors duration-200 font-medium" 
											target="_blank" 
											rel="noreferrer"
											title={l.fileName}
										>
											{l.fileName}
										</a>
									</td>
									<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
										{new Date(l.importDateTime).toLocaleString()}
									</td>
									<td className="px-6 py-4 whitespace-nowrap text-center">
										<span className="badge bg-blue-100 text-blue-800 border border-blue-200">
											{l.totalImported || (l.newJobs + l.updatedJobs)}
										</span>
									</td>
									<td className="px-6 py-4 whitespace-nowrap text-center">
										<span className="badge bg-green-100 text-green-800 border border-green-200">
											{l.newJobs}
										</span>
									</td>
									<td className="px-6 py-4 whitespace-nowrap text-center">
										<span className="badge bg-yellow-100 text-yellow-800 border border-yellow-200">
											{l.updatedJobs}
										</span>
									</td>
									<td className="px-6 py-4 whitespace-nowrap text-center">
										{l.failedJobs > 0 ? (
											<span className="badge bg-red-100 text-red-800 border border-red-200">
												{l.failedJobs}
											</span>
										) : (
											<span className="text-gray-300 font-medium">—</span>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</div>
	);
}

