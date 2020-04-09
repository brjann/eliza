const template = `
	<div class="eliza-progress-bar">
		<div class="bar-background">
			<div class="bar-foreground" :style="{ width: percentageStr }">
			</div>
		</div>
		<div class="count">
			{{ value }} / {{ count }} ({{ percentageStr }})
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
		percentageStr(): string {
			const thatAny = this as any;
			return `${(thatAny.value / thatAny.count) * 100}%`;
		},
	},
	components: {
	},
};
