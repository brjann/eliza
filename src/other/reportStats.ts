export class UserStats {
	private stats: Record<number, number> = {};
	private formDataStats: Record<string, number> = {};

	get(stat: number): number {
		return this.stats[stat] ?? 0;
	}

	inc(stat: number, value: number) {
		this.stats[stat] ??= 0;
		this.stats[stat] += value;
	}

	incFormData(name: string) {
		const currentValue = this.formDataStats[name] ?? 0;
		this.formDataStats[name] = currentValue + 1;
	}

	getFormDataCount(name: string) {
		return this.formDataStats[name] ?? 0;
	}
}
