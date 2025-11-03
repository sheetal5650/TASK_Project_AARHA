import axios from 'axios';
import { parseStringPromise } from 'xml2js';

function normalizeString(value){
	return Array.isArray(value) ? value[0] : value;
}

function deriveJobId(item){
	const guid = normalizeString(item.guid?._) || normalizeString(item.guid) || normalizeString(item.id) || normalizeString(item.link);
	return String(guid || '').trim();
}

function mapItemToJob(item, feedUrl){
	const title = normalizeString(item.title) || '';
	const company = normalizeString(item['dc:creator']) || normalizeString(item.creator) || normalizeString(item.company) || '';
	const location = normalizeString(item.location) || normalizeString(item['job:location']) || '';
	const description = normalizeString(item.description) || normalizeString(item['content:encoded']) || '';
	const postedAtText = normalizeString(item.pubDate) || normalizeString(item.pubdate) || normalizeString(item.date) || undefined;
	const postedAt = postedAtText ? new Date(postedAtText) : undefined;
	const sourceUrl = normalizeString(item.link) || feedUrl;
	return {
		jobId: deriveJobId(item) || sourceUrl,
		title,
		company,
		location,
		description,
		postedAt,
		sourceUrl,
	};
}

export async function fetchFeed(feedUrl){
	const response = await axios.get(feedUrl, { timeout: 30000 });
	const xml = response.data;
	const json = await parseStringPromise(xml, { explicitArray: true, ignoreAttrs: false });
	const channel = json?.rss?.channel?.[0];
	const items = channel?.item || json?.feed?.entry || [];
	const normalized = items.map((i) => mapItemToJob(i, feedUrl));
	return normalized;
}

export const DEFAULT_FEEDS = [
	'https://jobicy.com/?feed=job_feed',
	'https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time',
	'https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france',
	'https://jobicy.com/?feed=job_feed&job_categories=design-multimedia',
	'https://jobicy.com/?feed=job_feed&job_categories=data-science',
	'https://jobicy.com/?feed=job_feed&job_categories=copywriting',
	'https://jobicy.com/?feed=job_feed&job_categories=business',
	'https://jobicy.com/?feed=job_feed&job_categories=management',
	'https://www.higheredjobs.com/rss/articleFeed.cfm'
];

