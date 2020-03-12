const template = `
	<div class="time-picker-view" @click="onClick">
		<span class="mr-2" :class="{ 'c-grey-medium': !expandable }">{{ displayValue }}</span>
		<img v-if="expandable" src="icons/downArrowDarkBlue.svg" class="icon" :class="{ 'rotate-180': expanded }"/>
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
			default: 'välj tid',
		},
		expanded: {
			type: Boolean,
			default: undefined,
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
		onClick() {
			const thatAny = this as any;
			thatAny.$emit('update:expanded', !thatAny.expanded);
		}
	},
	computed: {
		displayValue(): string {
			const thatAny = this as any;
			const displayValue = thatAny.value || (this.expandable ? thatAny.pickStr : '-- : --');
			return displayValue;
		},
		expandable(): boolean {
			const thatAny = this as any;
			return thatAny.expanded !== undefined;
		}
	},
	components: {
	},
};
