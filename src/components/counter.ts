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
			default: undefined,
		},
		default: {
			type: Number,
			default: undefined,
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
		const thatAny = this as any;

		if (thatAny.value === undefined && thatAny.default !== undefined) {
			thatAny.update(thatAny.default);
		}
	},
	mounted() {
	},
	destroyed() {
	},
	methods: {
		update(value: number) {
			const thatAny = this as any;

			thatAny.$emit('input', value);
		},
		change(step: number) {
			const thatAny = this as any;
			const min: number | undefined = thatAny.min;
			const max: number | undefined = thatAny.max;
			const maxWrapValue = max === undefined ? Number.MAX_SAFE_INTEGER : max;
			const minWrapValue = min === undefined ? Number.MIN_SAFE_INTEGER : min;
			const currentValue = (thatAny.value === undefined) ? (min || 0) : thatAny.value;

			let newValue = currentValue + step;

			// Special case if value is undefined, set to min value or 0
			if (thatAny.value === undefined) {
				newValue = min || 0;
			}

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

			this.update(newValue);
		},
	},
	computed: {
		displayValue(): string {
			const thatAny = this as any;
			if (thatAny.value === undefined) return '-';

			return String(thatAny.value).padStart(thatAny.minDigits, '0') + thatAny.suffix;
		},
	},
	components: {
	},
};
