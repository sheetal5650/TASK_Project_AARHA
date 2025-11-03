import mongoose from 'mongoose';

const ImportLogSchema = new mongoose.Schema({
	fileName: String,
	importDateTime: { type: Date, default: Date.now },
	totalFetched: { type: Number, default: 0 },
	totalImported: { type: Number, default: 0 },
	newJobs: { type: Number, default: 0 },
	updatedJobs: { type: Number, default: 0 },
	failedJobs: { type: Number, default: 0 },
	failedReasons: [{ type: String }],
}, { timestamps: true, collection: 'import_logs' });

export default mongoose.models.ImportLog || mongoose.model('ImportLog', ImportLogSchema);

