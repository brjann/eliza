const template = `
	<div class="time-picker-view" :class="{ enabled: !disabled }">
		<span class="mr-2">{{ displayValue }}</span>
	</div>
`;

type Data = {
};

export default {
    props: {
		value: {
			type: String,
			default: '',
		},
		pickStr: {
			type: String,
			default: 'välj',
		},
		disabled: {
			type: Boolean,
			default: false,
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

			const displayValue = thatAny.value || (thatAny.disabled ? '-- : --' : thatAny.pickStr || '-- : --');

			return displayValue;
		},
	},
	components: {
	},
};
