import { expect } from 'chai';
import * as uuid from 'uuid'
import { InstanceData } from '../src/models';
import { ProblemSolvingSolution } from '../src/models/problemSolvingModels';

import { ProblemSolvingReport } from '../src/other/problemSolvingReport';

function createReport(
	entries: {
		userId?: string
		solutions: ProblemSolvingSolution[],
		instanceData?: InstanceData,
	}[] = []): ProblemSolvingReport {
	const report = new ProblemSolvingReport();

	for (const entry of entries) {
		report.add(entry.userId ?? uuid.v4(), { solutions: entry.solutions }, entry.instanceData ?? {});
	}

	return report;
}

function createSolution(solutionBase: Partial<ProblemSolvingSolution>): ProblemSolvingSolution {
	const solution: ProblemSolvingSolution = {
		id: solutionBase.id ?? uuid.v4(),
		summary: solutionBase.summary ?? 'A solution summary',
		picked: solutionBase.picked ?? false,
		pros: solutionBase.pros ?? (solutionBase.picked ? 'Pros' : ''),
		cons: solutionBase.cons ?? (solutionBase.picked ? 'Cons' : ''),
		planned: solutionBase.planned ?? false,
		plan: solutionBase.plan ?? (solutionBase.planned ? 'A plan' : ''),
		when: solutionBase.when ?? (solutionBase.planned ? '2022-03-28' : ''),
		reviewOptions: solutionBase.reviewOptions ?? [],
		reviewText : solutionBase.reviewText ?? '',
		deletedFromList: false,
		volatileData: {
			consHash: '',
			invalidPlan: false,
			prosHash: '',
			reviewHash: '',
			show: true,
			showPlannedAlert: false,
			showReview: false,
			showWhen: false,
			solutionHash: '',
			whenInDays: '0',
		}
	};

	return solution;
}

describe('ProblemSolvingReport', () => {
	it('should give an total average of 0 for empty report', () => {
		expect(createReport().total().problems).to.be.eq(0);
		expect(createReport().total().listedSolutions).to.be.eq(0);
		expect(createReport().total().pickedSolutions).to.be.eq(0);
		expect(createReport().total().plannedSolutions).to.be.eq(0);
		expect(createReport().total().reviewedSolutions).to.be.eq(0);
		expect(createReport().totalAvgPerUser().problems).to.be.eq(0);
		expect(createReport().totalAvgPerUser().listedSolutions).to.be.eq(0);
		expect(createReport().totalAvgPerUser().pickedSolutions).to.be.eq(0);
		expect(createReport().totalAvgPerUser().plannedSolutions).to.be.eq(0);
		expect(createReport().totalAvgPerUser().reviewedSolutions).to.be.eq(0);
	});

	it('should give stats for one entry with 1 problem, 4 solutions, 3 picked solutions, 2 planned solution and 1 reviewed solution', () => {
		const report = createReport([{
			solutions: [
				createSolution({picked: false}),
				createSolution({picked: true}),
				createSolution({picked: true, planned: true}),
				createSolution({picked: true, planned: true, reviewText: 'Easy peasy'}),
			],
		}]);

		expect(report.total().problems).to.be.eq(1);
		expect(report.total().listedSolutions).to.be.eq(4);
		expect(report.total().pickedSolutions).to.be.eq(3);
		expect(report.total().plannedSolutions).to.be.eq(2);
		expect(report.total().reviewedSolutions).to.be.eq(1);
		expect(report.totalAvgPerUser().problems).to.be.eq(1);
		expect(report.totalAvgPerUser().listedSolutions).to.be.eq(4);
		expect(report.totalAvgPerUser().pickedSolutions).to.be.eq(3);
		expect(report.totalAvgPerUser().plannedSolutions).to.be.eq(2);
		expect(report.totalAvgPerUser().reviewedSolutions).to.be.eq(1);
	});

	it('should give stats for multiple users', () => {
		const report = createReport([
			{
				solutions: [
					createSolution({picked: false}),
					createSolution({picked: true}),
					createSolution({picked: true, planned: true}),
					createSolution({picked: true, planned: true, reviewText: 'Easy peasy'}),
				],
			},
			{
				solutions: [
					createSolution({picked: false}),
					createSolution({picked: true}),
					createSolution({picked: true}),
					createSolution({picked: true, planned: true, reviewOptions: ['Jobbigt']}),
					createSolution({picked: true, planned: true, reviewText: 'Rough one'}),
				],
			}
		]);

		expect(report.total().problems).to.be.eq(1 + 1);
		expect(report.total().listedSolutions).to.be.eq(4 + 5);
		expect(report.total().pickedSolutions).to.be.eq(3 + 4);
		expect(report.total().plannedSolutions).to.be.eq(2 + 2);
		expect(report.total().reviewedSolutions).to.be.eq(1 + 2);
		expect(report.totalAvgPerUser().problems).to.be.eq((1 + 1) / 2);
		expect(report.totalAvgPerUser().listedSolutions).to.be.eq((4 + 5) / 2);
		expect(report.totalAvgPerUser().pickedSolutions).to.be.eq((3 + 4) / 2);
		expect(report.totalAvgPerUser().plannedSolutions).to.be.eq((2 + 2) / 2);
		expect(report.totalAvgPerUser().reviewedSolutions).to.be.eq((1 + 2) / 2);
	});


	it('should generate csv with user data', () => {
		const userId1 = uuid.v4();
		const userId2 = uuid.v4();

		const report = createReport([
			{
				userId: userId1,
				solutions: [
					createSolution({picked: false}),
					createSolution({picked: true}),
					createSolution({picked: true, planned: true}),
					createSolution({picked: true, planned: true, reviewText: 'Easy peasy'}),
				],
				instanceData: { 'formData-name': 'korv' },
			},
			{
				userId: userId1,
				solutions: [
					createSolution({picked: true}),
					createSolution({picked: true, planned: true, reviewText: 'Jodå'}),
				],
				instanceData: { 'formData-name': 'tolv' },
			},
			{
				userId: userId2,
				solutions: [
					createSolution({picked: false}),
					createSolution({picked: true}),
					createSolution({picked: true}),
					createSolution({picked: true, planned: true, reviewOptions: ['Jobbigt']}),
					createSolution({picked: true, planned: true, reviewText: 'Rough one'}),
				],
				instanceData: { 'formData-name': 'asdf', 'formData-korv,sort': 'käse' },
			}
		]);

		const csv = report.getUserStatsCsvString();
		const lines = csv.split('\n');

		expect(lines.length).to.be.eq(4);
		expect(lines[0]).to.be.eq('Deltagar-ID,Antal problem,Listade lösningar,Valda lösningar,Planerade lösningar,Utvärderade lösningar,Borttagna lösningar,"input-name","input-korv,sort"');
		expect(lines[1]).to.be.eq(`${userId1},2,6,5,3,2,0,2,0`);
		expect(lines[2]).to.be.eq(`${userId2},1,5,4,2,2,0,1,1`);
		expect(lines[3]).to.be.eq('');
	});
});
