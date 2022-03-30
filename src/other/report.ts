import { exposureContentKeyPrefix } from "../store/exposureStore";
import { problemSolvingContentKeyPrefix } from "../store/problemSolvingStore";
import { ExposureReport } from "./exposureReport";
import { ProblemSolvingReport } from "./problemSolvingReport";
import { DbJsonReader, instanceDataContentKeyPrefix, parseContentKey } from "./utils";

type Entry = {
	id: string,
	user_id: string
	time: string
	namespace: string
	key: string
	value: string
};

const ExposurePrefix = exposureContentKeyPrefix;
const ProblemSolvingPrefix = problemSolvingContentKeyPrefix;
const InstanceDataPrefix = instanceDataContentKeyPrefix;

export class Report {
	private keys: string[];
	private tmpEntries: Record<string, Entry> = {};
	private exposureReport: ExposureReport = new ExposureReport();
	private problemSolvingReport: ProblemSolvingReport = new ProblemSolvingReport();

	constructor(keys: string[]) {
		this.keys = keys;
	}

	static async fromJsonFile(file: Blob): Promise<Report> {
		const jsonReader = new DbJsonReader(file);

		const report = new Report([
			'user_id',
			'id',
			'time',
			'namespace',
			'key',
			'value'
		]);

		let eof = false;
		let jsonObj;

		({ eof, jsonObj } = await jsonReader.next());
		while (!eof) {
			report.add(jsonObj as Entry);

			({ eof, jsonObj } = await jsonReader.next());
		}

		report.processEntries();

		return report;
	}

	add(entry: Entry) {
		this.checkEntry(entry);

		// Skip data we don't handle
		if (![ExposurePrefix, ProblemSolvingPrefix, InstanceDataPrefix].some(x => entry.key.startsWith(x))) {
			// console.log(`Ignoring row with value name: ${entry.key}`);
			return;
		}

		// Update with latest id
		const existingId = Number.parseInt(this.tmpEntries[entry.key]?.id);
		const id = Number.parseInt(entry.id);

		if (isNaN(id)) throw new Error(`Id is not a number: ${entry.id}`);

		if (isNaN(existingId) || id > existingId) {
			this.tmpEntries[entry.key] = entry;
		}
	}

	private checkEntry(entry: Entry) {
		const keys = Object.keys(entry);

		for (const expectedKey of this.keys) {
			if (!keys.includes(expectedKey)) {
				throw new Error(`Entry is missing key: "${expectedKey}", entry: ${JSON.stringify(entry)}`);
			}
		}
	}

	processEntries() {
		for (const entry of Object.values(this.tmpEntries)) {
			if ([ExposurePrefix, ProblemSolvingPrefix].some(x => entry.key.startsWith(x))) {
				const { prefix, uuid } = parseContentKey(entry.key);

				if (!prefix || !uuid) {
					console.log(`Failed to parse content key "${entry.key}", skipping entry with ID: ${entry.id}`);
					continue;
				}

				const instanceDataKey = `${InstanceDataPrefix}${uuid}`;
				const instanceData = this.tmpEntries[instanceDataKey] ? JSON.parse(this.tmpEntries[instanceDataKey].value) : {};

				const parsedContent = JSON.parse(entry.value);

				try {
					if (prefix === ExposurePrefix) {
						this.exposureReport.add(entry.user_id, parsedContent);
					} else if (prefix === ProblemSolvingPrefix) {
						this.problemSolvingReport.add(entry.user_id, parsedContent, instanceData);
					}
				} catch (err_) {
					const err = err_ as Error;
					throw new Error(`Failed to add entry with ID: ${entry.id}\n\nError: ${err.message}`);
				}
			}
		}
	}

	print() {
		for (const user in this.tmpEntries) {
			console.log('- ' + user);
			for (const key of Object.keys(this.tmpEntries[user])) {
				console.log(key + ': ' + (this.tmpEntries[user] as any)[key])
			}
		}
	}

	getExposureReport(): ExposureReport {
		return this.exposureReport;
	}

	getProblemSolvingReport(): ProblemSolvingReport {
		return this.problemSolvingReport;
	}
}
