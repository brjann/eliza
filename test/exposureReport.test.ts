import { expect } from 'chai';
import * as uuid from 'uuid'
import { Exposure, ExposureSituation } from '../src/models/exposureModels';

import { ExposureReport } from '../src/other/exposureReport';

function createReport(entries: { situations: ExposureSituation[], userId?: string }[] = []): ExposureReport {
	const report = new ExposureReport();

	for (const entry of entries) {
		report.add(entry.userId ?? uuid.v4(), { situations: entry.situations });
	}

	return report;
}

function createSituation(options: Partial<ExposureSituation>): ExposureSituation {
	return {
		description: options.description ?? 'an situation',
		isPicked: options.isPicked ?? false,
		exposures: options.exposures ?? [],
	};
}

function createExposure(options: Partial<Exposure>): Exposure {
	return {
		isPicked: options.isPicked ?? false,
		count: options.count ?? 0,
		description: options.description ?? 'an exposure',
		isPlanned: options.isPlanned ?? false,
		isReviewed: options.isReviewed ?? false,
		plan: options.plan ?? 'a plan',
		planResistance: options.planResistance ?? 1,
		reviewResistance: options.reviewResistance ?? undefined,
		reviewSummary: options.reviewSummary ?? undefined,
	};
}

function createSituationAndExposures(exposures: Partial<Exposure>[]): ExposureSituation {
	const createdExposures: Exposure[] = [];
	for (const exposure of exposures) {
		createdExposures.push(createExposure(exposure));
	}

	return createSituation({isPicked: true, exposures: createdExposures});
}

describe('ExposureReport', () => {
	it('should give an total average of 0 for empty report', () => {
		expect(createReport().total().pickedSituations).to.be.eq(0);
		expect(createReport().total().plannedExposures).to.be.eq(0);
		expect(createReport().total().performedExposures).to.be.eq(0);
		expect(createReport().total().performedCount).to.be.eq(0);
		expect(createReport().total().reviewedExposures).to.be.eq(0);
		expect(createReport().totalAvgPerUser().pickedSituations).to.be.eq(0);
		expect(createReport().totalAvgPerUser().plannedExposures).to.be.eq(0);
		expect(createReport().totalAvgPerUser().performedExposures).to.be.eq(0);
		expect(createReport().totalAvgPerUser().performedCount).to.be.eq(0);
		expect(createReport().totalAvgPerUser().reviewedExposures).to.be.eq(0);
	});

	it('should give stats for one entry with 3 picked situations and 2 planned exposures', () => {
		const report = createReport([{
			situations: [
				createSituationAndExposures([{isPlanned: true}]),
				createSituationAndExposures([{isPlanned: true}]),
				createSituationAndExposures([{isPlanned: false}]),
				createSituation({isPicked: false}),
			],
		}]);

		expect(report.total().pickedSituations).to.be.eq(3);
		expect(report.total().plannedExposures).to.be.eq(2);
		expect(report.total().performedExposures).to.be.eq(0);
		expect(report.total().performedCount).to.be.eq(0);
		expect(report.total().reviewedExposures).to.be.eq(0);
		expect(report.totalAvgPerUser().pickedSituations).to.be.eq(3);
		expect(report.totalAvgPerUser().plannedExposures).to.be.eq(2);
		expect(report.totalAvgPerUser().performedExposures).to.be.eq(0);
		expect(report.totalAvgPerUser().performedCount).to.be.eq(0);
		expect(report.totalAvgPerUser().reviewedExposures).to.be.eq(0);
	});

	it('should give stats for multiple users', () => {
		const report = createReport([
			{
				userId: uuid.v4(),
				situations: [
					createSituationAndExposures([{isPlanned: false}]),
					createSituationAndExposures([{count: 1, isPlanned: true}]),
					createSituationAndExposures([{count: 2, isPlanned: true, isReviewed: true}]),
					createSituationAndExposures([{isPlanned: false}]),
					createSituation({isPicked: false}),
				],
			},
			{
				userId: uuid.v4(),
				situations: [
					createSituationAndExposures([{isPlanned: false}]),
					createSituationAndExposures([{count: 1, isPlanned: true, isReviewed: true}]),
					createSituationAndExposures([{isPlanned: false}]),
					createSituation({isPicked: false}),
					createSituation({isPicked: false}),
				],
			}
		]);

		expect(report.total().pickedSituations).to.be.eq(4+3);
		expect(report.total().plannedExposures).to.be.eq(2+1);
		expect(report.total().performedExposures).to.be.eq(2+1);
		expect(report.total().performedCount).to.be.eq(3+1);
		expect(report.total().reviewedExposures).to.be.eq(1+1);

		expect(report.totalAvgPerUser().pickedSituations).to.be.eq(7/2);
		expect(report.totalAvgPerUser().plannedExposures).to.be.eq(3/2);
		expect(report.totalAvgPerUser().performedExposures).to.be.eq(3/2);
		expect(report.totalAvgPerUser().performedCount).to.be.eq(4/2);
		expect(report.totalAvgPerUser().reviewedExposures).to.be.eq(2/2);
	});

	it('should generate csv with user data', () => {
		const userId1 = uuid.v4();
		const userId2 = uuid.v4();

		const report = createReport([
			{
				userId: userId1,
				situations: [
					createSituationAndExposures([{isPlanned: false}]),
					createSituationAndExposures([{count: 1, isPlanned: true}]),
					createSituationAndExposures([{count: 1, isPlanned: true, isReviewed: true}]),
					createSituationAndExposures([{isPlanned: false}]),
					createSituation({isPicked: false}),
				],
			},
			{
				userId: userId2,
				situations: [
					createSituationAndExposures([{isPlanned: false}]),
					createSituationAndExposures([{count: 1, isPlanned: true, isReviewed: true}]),
					createSituationAndExposures([{isPlanned: false}]),
					createSituation({isPicked: false}),
					createSituation({isPicked: false}),
				],
			}
		]);

		const csv = report.getUserStatsCsvString();
		const lines = csv.split('\n');

		expect(lines.length).to.be.eq(4);
		expect(lines[0]).to.be.eq('Deltagar-ID,Valda situationer,Planerade exponeringar,Utförda exponeringar,Antal gånger utförda exponeringar,Utvärderade exponeringar');
		expect(lines[1]).to.be.eq(`${userId1},4,2,2,2,1`);
		expect(lines[2]).to.be.eq(`${userId2},3,1,1,1,1`);
		expect(lines[3]).to.be.eq('');
	});
});
