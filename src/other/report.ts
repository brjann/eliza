import { ExposureReport } from "./exposureReport";
import { DbJsonReader } from "./utils";

type Entry = {
	id: string,
	user_id: string
	time: string
	namespace: string
	key: string
	value: string
};

const ExposurePrefix = '__exposure_';

export class Report {
	private keys: string[];
	private tmpEntries: Record<string, Entry> = {};
	private exposureReport: ExposureReport = new ExposureReport();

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
		if (!entry.key.startsWith(ExposurePrefix)) {
			// console.log(`Ignoring row with value name: ${entry.key}`);
			return;
		}

		// Update with latest id
		const existingId = Number.parseInt(this.tmpEntries[entry.key]?.id);
		const id = Number.parseInt(entry.id);

		if (isNaN(id)) throw new Error(`Time is not a number: ${entry.id}`);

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
			if (entry.key.startsWith(ExposurePrefix)) {
				const exposureState = JSON.parse(entry.value);
				this.exposureReport.add(entry.user_id, exposureState);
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
}
