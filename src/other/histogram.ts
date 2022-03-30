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
