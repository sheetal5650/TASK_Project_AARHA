import dynamic from 'next/dynamic';

const JobsTable = dynamic(() => import('../../components/JobsTable'), { ssr: false });

export default function JobsPage(){
	return (
		<div className="space-y-6 animate-in fade-in duration-500">
			<div>
				<h1 className="text-4xl font-extrabold text-gray-900 mb-3 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text">
					Job Listings
				</h1>
				<p className="text-lg text-gray-600 leading-relaxed">
					Browse all imported job opportunities from XML feeds. Search, filter, and explore career opportunities.
				</p>
			</div>
			<JobsTable />
		</div>
	);
}

