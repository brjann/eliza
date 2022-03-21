import { ExposureState } from "../models/exposureModels";

export class Histogram {
	private data: Record<number, number> = {};

	add(value: number) {
		const currentValue = this.data[value] ?? 0;
		this.data[value] = currentValue + 1;
	}

	sum(): number {
		return Object.entries(this.data)
			.reduce((sum, [value, count]) => sum + Number(value) * count, 0);
	}
}

enum Stat {
	PickedSituations,
	PerformedExposures,
	PlannedExposures,
	ReviewedExposures
};

export type ReportResult = {
	pickedSituations: number,
	plannedExposures: number,
	performedExposures: number,
	reviewedExposures: number,
};

class Stats {
	private histograms: Record<number, Histogram> = {};

	constructor() {
		for (const stat in Stat) {
			this.histograms[stat] = new Histogram();
		}
	}

	get(stat: Stat): Histogram {
		return this.histograms[stat];
	}
}

class UserStats {
	private stats: Record<number, number> = {};

	constructor() {
		for (const stat in Stat) {
			this.stats[stat] = 0;
		}
	}

	get(stat: Stat): Number {
		return this.stats[stat];
	}

	inc(stat: Stat, value: number) {
		this.stats[stat] += value;
	}
}

export class ExposureReport {
	private userStats: Record<string, UserStats> = {};
	private totalStatsPerUser: Stats = new Stats();

	add(userId: string, state: ExposureState) {
		let pickedSituations = 0;
		let plannedExposures = 0;
		let performedExposures = 0;
		let reviewedExposures = 0;

		for (const situation of state.situations) {
			if (situation.isPicked) pickedSituations++;

			for (const exposure of situation.exposures) {
				if (exposure.isPlanned) plannedExposures++;
				if (exposure.count) performedExposures++;
				if (exposure.isReviewed) reviewedExposures++;
			}
		}

		this.totalStatsPerUser.get(Stat.PickedSituations).add(pickedSituations);
		this.totalStatsPerUser.get(Stat.PlannedExposures).add(plannedExposures);
		this.totalStatsPerUser.get(Stat.PerformedExposures).add(performedExposures);
		this.totalStatsPerUser.get(Stat.ReviewedExposures).add(reviewedExposures);

		// Save user aggregated stats
		const userStats = this.userStats[userId] ?? new UserStats();
		userStats.inc(Stat.PickedSituations, pickedSituations);
		userStats.inc(Stat.PlannedExposures, plannedExposures);
		userStats.inc(Stat.PerformedExposures, performedExposures);
		userStats.inc(Stat.ReviewedExposures, reviewedExposures);

		this.userStats[userId] = userStats;
	}

	getUserStats(): Record<string, UserStats> {
		return this.userStats;
	}

	getUserStatsCsvString(): string {
		let result = '';
		result += 'Deltagar-ID,Valda situationer,Planerade exponeringar,Utförda exponeringar,Utvärderade exponeringar\n'

		for (const [userId, stats] of Object.entries(this.userStats)) {
			result += `${userId},${stats.get(Stat.PickedSituations)},${stats.get(Stat.PlannedExposures)},${stats.get(Stat.PerformedExposures)},${stats.get(Stat.ReviewedExposures)}\n`
		}

		return result;
	}

	userCount(): number {
		return Object.keys(this.userStats).length;
	}

	total(): ReportResult {
		return {
			pickedSituations: this.totalStatsPerUser.get(Stat.PickedSituations).sum(),
			plannedExposures: this.totalStatsPerUser.get(Stat.PlannedExposures).sum(),
			performedExposures: this.totalStatsPerUser.get(Stat.PerformedExposures).sum(),
			reviewedExposures: this.totalStatsPerUser.get(Stat.ReviewedExposures).sum(),
		};
	}

	totalAvgPerUser(): ReportResult {
		const nofUsers = this.userCount() || 1;

		return {
			pickedSituations: this.totalStatsPerUser.get(Stat.PickedSituations).sum() / nofUsers,
			performedExposures: this.totalStatsPerUser.get(Stat.PerformedExposures).sum() / nofUsers,
			plannedExposures: this.totalStatsPerUser.get(Stat.PlannedExposures).sum() / nofUsers,
			reviewedExposures: this.totalStatsPerUser.get(Stat.ReviewedExposures).sum() / nofUsers,
		};
	}
}