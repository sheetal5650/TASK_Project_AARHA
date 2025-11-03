import './globals.css';
import type { ReactNode } from 'react';
import Link from 'next/link';

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<body className="min-h-screen">
				<header className="border-b bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
					<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
						<div className="flex items-center justify-between h-16">
							<Link href="/" className="flex items-center gap-2 group">
								<div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md group-hover:shadow-lg transition-all duration-200 group-hover:scale-105">
									<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
									</svg>
								</div>
								<h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Artha Job Importer</h1>
							</Link>
							<nav className="flex items-center space-x-2">
								<Link 
									href="/" 
									className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
								>
									Home
								</Link>
								<Link 
									href="/imports" 
									className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
								>
									Import History
								</Link>
								<Link 
									href="/jobs" 
									className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
								>
									Jobs
								</Link>
							</nav>
						</div>
					</div>
				</header>
				<main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">{children}</main>
				<footer className="border-t bg-white/50 backdrop-blur-sm mt-12">
					<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
						<p className="text-center text-sm text-gray-500">
							© {new Date().getFullYear()} Artha Job Importer. All rights reserved.
						</p>
					</div>
				</footer>
			</body>
		</html>
	);
}

