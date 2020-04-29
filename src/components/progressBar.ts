const paddingPercentage = 3;
const percentageLabelWidth = 30;
const template = `
	<div class="eliza-progress-bar mx-auto" :style="{ width: widthStr }">
		<div class="bar-background">
			<div class="bar-foreground" :style="{ width: percentageStr }">
			</div>
		</div>

		<div v-if="!percentageLabel" class="count">
			{{ value }} / {{ count }} ({{ percentageStr }})
		</div>

		<div v-if="percentageLabel" class="percentage-label" :style="{ left: percentageLabelLeftPositionStr }">
			<span>{{ percentageStr }}</span>
		</div>
	</div>
`;

type Data = {
};

export default {
    props: {
		value: {
			type: Number,
			default: 0,
		},
		count: {
			type: Number,
			default: 0,
		},
		percentageLabel: {
			type: Boolean,
			default: true
		}
	},
	template,
	data: (): Data => {
		return {
		}
	},
	created() {
	},
	mounted() {
	},
	destroyed() {
	},
	methods: {
	},
	computed: {
		widthStr(): string {
			return `${100 - paddingPercentage}%`;
		},
		percentage(): number {
			const thatAny = this as any;
			return Math.round((thatAny.value / thatAny.count) * 100);
		},
		percentageStr(): string {
			const thatAny = this as any;
			return `${thatAny.percentage}%`;
		},
		percentageLabelLeftPositionStr(): string {
			const thatAny = this as any;
			return `calc(${thatAny.percentage}% - ${percentageLabelWidth / 2}px)`;
		}
	},
	components: {
	},
};
