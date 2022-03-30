import { InstanceData } from "../models";
import { ProblemSolvingState } from "../models/problemSolvingModels";
import { UserStats } from "./reportStats";
import { parseFormData } from "./utils";

export enum ProblemSolvingStat {
	Problems,
	ListedSolutions,
	PickedSolutions,
	PlannedSolutions,
	ReviewedSolutions,
	DeletedSolutions,
};

export type ProblemSolvingReportResult = {
	problems: number,
	listedSolutions: number,
	pickedSolutions: number,
	plannedSolutions: number,
	reviewedSolutions: number,
	deletedSolutions: number,
};

export class ProblemSolvingReport {
	private userStats: Record<string, UserStats> = {};
	private formDataNames: string[] = [];

	add(userId: string, state: ProblemSolvingState, instanceData: InstanceData) {
		let nofProblems = 0;
		let listedSolutions = 0;
		let pickedSolutions = 0;
		let plannedSolutions = 0;
		let reviewedSolutions = 0;
		let deletedSolutions = 0;

		++nofProblems;
		listedSolutions += state.solutions.length;

		for (const solution of state.solutions) {
			if (solution.deletedFromList) ++deletedSolutions;
			if (solution.picked) ++pickedSolutions;
			if (solution.planned) ++plannedSolutions;
			if (solution.reviewText || solution.reviewOptions.length) ++reviewedSolutions;
		}

		// Save user aggregated stats
		const userStats = this.userStats[userId] ?? new UserStats();
		userStats.inc(ProblemSolvingStat.Problems, nofProblems);
		userStats.inc(ProblemSolvingStat.ListedSolutions, listedSolutions);
		userStats.inc(ProblemSolvingStat.PickedSolutions, pickedSolutions);
		userStats.inc(ProblemSolvingStat.PlannedSolutions, plannedSolutions);
		userStats.inc(ProblemSolvingStat.ReviewedSolutions, reviewedSolutions);
		userStats.inc(ProblemSolvingStat.DeletedSolutions, deletedSolutions);

		// Form data stats
		const formData = parseFormData(instanceData);
		for (const [name, value] of Object.entries(formData)) {
			if (!this.formDataNames.includes(name)) this.formDataNames.push(name);
			if (value) userStats.incFormData(name);
		}

		this.userStats[userId] = userStats;
	}

	getUserStats(): Record<string, UserStats> {
		return this.userStats;
	}

	getUserStatsCsvString(): string {
		let result = '';
		result += 'Deltagar-ID';
		result += ',Antal problem';
		result += ',Listade lösningar';
		result += ',Valda lösningar';
		result += ',Planerade lösningar';
		result += ',Utvärderade lösningar';
		result += ',Borttagna lösningar';

		for (const formDataName of this.formDataNames) {
			const column = `input-${formDataName}`;
			result += `,"${column}"`;
		}

		result += '\n';

		for (const [userId, stats] of Object.entries(this.userStats)) {
			result += `${userId}`;
			result += `,${stats.get(ProblemSolvingStat.Problems)}`;
			result += `,${stats.get(ProblemSolvingStat.ListedSolutions)}`;
			result += `,${stats.get(ProblemSolvingStat.PickedSolutions)}`;
			result += `,${stats.get(ProblemSolvingStat.PlannedSolutions)}`;
			result += `,${stats.get(ProblemSolvingStat.ReviewedSolutions)}`;
			result += `,${stats.get(ProblemSolvingStat.DeletedSolutions)}`;

			for (const formDataName of this.formDataNames) {
				result += `,${stats.getFormDataCount(formDataName)}`
			}

			result += `\n`;
		}

		return result;
	}

	userCount(): number {
		return Object.keys(this.userStats).length;
	}

	total(): ProblemSolvingReportResult {
		const results: ProblemSolvingReportResult = {
			problems: 0,
			listedSolutions: 0,
			pickedSolutions: 0,
			plannedSolutions: 0,
			reviewedSolutions: 0,
			deletedSolutions: 0,
		};

		for (const stats of Object.values(this.userStats)) {
			results.problems += stats.get(ProblemSolvingStat.Problems);
			results.listedSolutions += stats.get(ProblemSolvingStat.ListedSolutions);
			results.pickedSolutions += stats.get(ProblemSolvingStat.PickedSolutions);
			results.plannedSolutions += stats.get(ProblemSolvingStat.PlannedSolutions);
			results.reviewedSolutions += stats.get(ProblemSolvingStat.ReviewedSolutions);
			results.deletedSolutions += stats.get(ProblemSolvingStat.DeletedSolutions);
		}

		return results;
	}

	totalAvgPerUser(): ProblemSolvingReportResult {
		const nofUsers = this.userCount() || 1;
		const totals = this.total();
		const results: ProblemSolvingReportResult = {
			problems: totals.problems / nofUsers,
			listedSolutions: totals.listedSolutions / nofUsers,
			pickedSolutions: totals.pickedSolutions / nofUsers,
			plannedSolutions: totals.plannedSolutions / nofUsers,
			reviewedSolutions: totals.reviewedSolutions / nofUsers,
			deletedSolutions: totals.deletedSolutions / nofUsers,
		};

		return results;
	}
}
