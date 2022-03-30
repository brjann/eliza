import { ExposureState } from "../models/exposureModels";
import { UserStats } from "./reportStats";

export enum ExposureStat {
	PickedSituations,
	PerformedExposures,
	PerformedCount,
	PlannedExposures,
	ReviewedExposures
};

export type ExposureReportResult = {
	pickedSituations: number,
	plannedExposures: number,
	performedExposures: number,
	performedCount: number,
	reviewedExposures: number,
};

export class ExposureReport {
	private userStats: Record<string, UserStats> = {};

	add(userId: string, state: ExposureState) {
		let pickedSituations = 0;
		let plannedExposures = 0;
		let performedExposures = 0;
		let performedCount = 0;
		let reviewedExposures = 0;

		if (!state.situations) return;

		for (const situation of state.situations) {
			if (situation.isPicked) pickedSituations++;

			for (const exposure of situation.exposures) {
				if (exposure.isPlanned) plannedExposures++;
				if (exposure.count) {
					performedExposures++;
					performedCount += exposure.count;
				}
				if (exposure.isReviewed || exposure.reviewSummary?.trim() || exposure.reviewResistance) reviewedExposures++;
			}
		}

		// Save user aggregated stats
		const userStats = this.userStats[userId] ?? new UserStats();
		userStats.inc(ExposureStat.PickedSituations, pickedSituations);
		userStats.inc(ExposureStat.PlannedExposures, plannedExposures);
		userStats.inc(ExposureStat.PerformedExposures, performedExposures);
		userStats.inc(ExposureStat.ReviewedExposures, reviewedExposures);
		userStats.inc(ExposureStat.PerformedCount, performedCount);

		this.userStats[userId] = userStats;
	}

	getUserStats(): Record<string, UserStats> {
		return this.userStats;
	}

	getUserStatsCsvString(): string {
		let result = '';
		result += 'Deltagar-ID,Valda situationer,Planerade exponeringar,Utförda exponeringar,Antal gånger utförda exponeringar,Utvärderade exponeringar\n'

		for (const [userId, stats] of Object.entries(this.userStats)) {
			result += `${userId},${stats.get(ExposureStat.PickedSituations)},${stats.get(ExposureStat.PlannedExposures)},${stats.get(ExposureStat.PerformedExposures)},${stats.get(ExposureStat.PerformedCount)},${stats.get(ExposureStat.ReviewedExposures)}\n`
		}

		return result;
	}

	userCount(): number {
		return Object.keys(this.userStats).length;
	}

	total(): ExposureReportResult {
		const results: ExposureReportResult = {
			pickedSituations: 0,
			plannedExposures: 0,
			performedExposures: 0,
			performedCount: 0,
			reviewedExposures: 0,
		};

		for (const stats of Object.values(this.userStats)) {
			results.pickedSituations += stats.get(ExposureStat.PickedSituations);
			results.plannedExposures += stats.get(ExposureStat.PlannedExposures);
			results.performedExposures += stats.get(ExposureStat.PerformedExposures);
			results.performedCount += stats.get(ExposureStat.PerformedCount);
			results.reviewedExposures += stats.get(ExposureStat.ReviewedExposures);
		}

		return results;
	}

	totalAvgPerUser(): ExposureReportResult {
		const nofUsers = this.userCount() || 1;
		const totals = this.total();
		const results: ExposureReportResult = {
			pickedSituations: totals.pickedSituations / nofUsers,
			plannedExposures: totals.plannedExposures / nofUsers,
			performedExposures: totals.performedExposures / nofUsers,
			performedCount: totals.performedCount / nofUsers,
			reviewedExposures: totals.reviewedExposures / nofUsers,
		};

		return results;
	}
}