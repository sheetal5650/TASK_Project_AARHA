import mongoose from 'mongoose';

export async function connectToDatabase() {
	const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/artha_job_importer';
	mongoose.set('strictQuery', true);
	await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
}

