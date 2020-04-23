const template = `
	<div class="counter" :class="{ horizontal: horizontal }">
		<button class="counter-button" :class="{ horizontal: horizontal }" @click="change(step)">&#x2B;</button>
		<input class="counter-input" :class="{ horizontal: horizontal }" :value="displayValue" disabled/>
		<button class="counter-button" :class="{ horizontal: horizontal }" @click="change(-step)">&#x2212;</button>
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
		horizontal: {
			type: Boolean,
			default: false,
		},
		min: {
			type: Number,
			default: undefined,
		},
		max: {
			type: Number,
			default: undefined,
		},
		wrap: {
			type: Boolean,
			default: false,
		},
		step: {
			type: Number,
			default: 1,
		},
		minDigits: {
			type: Number,
			default: 1,
		},
		suffix: {
			type: String,
			default: ''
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
		change(step: number) {
			const thatAny = this as any;
			const min: number | undefined = thatAny.min;
			const max: number | undefined = thatAny.max;
			const maxWrapValue = max === undefined ? Number.MAX_SAFE_INTEGER : max;
			const minWrapValue = min === undefined ? Number.MIN_SAFE_INTEGER : min;

			let newValue = thatAny.value + step;
			if (min !== undefined && newValue < min) {
				if (thatAny.wrap) {
					newValue = maxWrapValue - (Math.abs(min - newValue) - 1);
					thatAny.$emit('minWrap');
				} else {
					newValue = thatAny.min;
				}
			}
			if (max !== undefined && newValue > max) {
				if (thatAny.wrap) {
					newValue = minWrapValue + (Math.abs(max - newValue) - 1);
					thatAny.$emit('maxWrap');
				} else {
					newValue = thatAny.max;
				}
			}

			// @ts-ignore
			this.$emit('input', newValue);
		},
	},
	computed: {
		displayValue(): string {
			const thatAny = this as any;
			return String(thatAny.value).padStart(thatAny.minDigits, '0') + thatAny.suffix;
		},
	},
	components: {
	},
};
