import dynamic from 'next/dynamic';

const ImportTable = dynamic(() => import('../../components/ImportTable'), { ssr: false });

export default function ImportsPage(){
	return (
		<div className="space-y-6 animate-in fade-in duration-500">
			<div>
				<h1 className="text-4xl font-extrabold text-gray-900 mb-3 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text">
					Import History
				</h1>
				<p className="text-lg text-gray-600 leading-relaxed">
					Monitor XML feed import runs, track success rates, and view detailed import logs with real-time updates.
				</p>
			</div>
			<ImportTable />
		</div>
	);
}

