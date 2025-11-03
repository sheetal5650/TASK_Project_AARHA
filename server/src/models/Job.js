import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema({
	jobId: { type: String, index: true, unique: true },
	title: String,
	company: String,
	location: String,
	description: String,
	postedAt: Date,
	sourceUrl: String,
	lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.models.Job || mongoose.model('Job', JobSchema);

