const template = `
	<div class="value-view" :class="{ enabled: !disabled }">
		<span v-if="!hasValue">{{ pickStr }}</span>
		<span v-else class="mr-2">{{ displayValue }}</span>
	</div>
`;

type Data = {
};

export default {
    props: {
		value: {
			type: [ String, Number, Boolean ],
			default: undefined,
		},
		pickStr: {
			type: String,
			default: 'välj',
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		prefix: {
			type: String,
			default: ''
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
	},
	computed: {
		displayValue(): string {
			const thatAny = this as any;

			const displayValue = (thatAny.value === undefined) ? (thatAny.disabled ? '-' : thatAny.pickStr || '-') : thatAny.value;

			return thatAny.prefix + displayValue + thatAny.suffix;
		},
		hasValue(): boolean {
			const thatAny = this as any;

			if (typeof thatAny.value === 'string') {
				return !!thatAny.value;
			}

			return thatAny.value !== undefined;
		}
	},
	components: {
	},
};
