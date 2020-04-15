const template = `
	<div class="time-picker-view" :class="{ enabled: !disabled }">
		<span v-if="!hasValue">{{ pickStr }}</span>
		<span v-else-if="isDuration" class="mr-2">{{ displayDuration }}</span>
		<span v-else class="mr-2">{{ displayTime }}</span>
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
		isDuration: {
			type: Boolean,
			default: false
		},
		prefix: {
			type: String,
			default: ''
		},
		hoursSuffix: {
			type: String,
			default: ' tim'
		},
		minutesSuffix: {
			type: String,
			default: ' min'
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
		timeStr(): string {
			const thatAny = this as any;

			return thatAny.value || '';
		},
		displayTime(): string {
			const thatAny = this as any;

			const displayValue = thatAny.value || (thatAny.disabled ? '-- : --' : thatAny.pickStr || '-- : --');

			return thatAny.prefix + displayValue;
		},
		displayDuration(): string {
			const thatAny = this as any;
			const timeStr = thatAny.timeStr;
			let [hours, minutes] = timeStr.split(':');
			hours = (hours && !thatAny.disabled) ? Number(hours) : '--';
			minutes = (minutes && !thatAny.disabled) ? Number(minutes) : '--';

			return `${hours}${thatAny.hoursSuffix} ${minutes}${thatAny.minutesSuffix}`;
		},
		hasValue(): boolean {
			const thatAny = this as any;

			return !!thatAny.value;
		}
	},
	components: {
	},
};
