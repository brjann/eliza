import { DateTime } from 'luxon';

const template = `
	<div v-if="visible" class="date-picker">
		<button class="counter-button horizontal" @click="previous()">&#x2212;</button>
		<input class="counter-input horizontal py-2" :value="displayValue" disabled/>
		<button class="counter-button horizontal" @click="next()">&#x2B;</button>
	</div>
`;

type Data = {
	pickedDate: string,
	specificDateIndex: number,
};

export default {
    props: {
		default: {
			type: String,
			default: '',
		},
		value: {
			type: String,
			default: '',
		},
		dates: {
			type: Array,
			default: () => [],
		},
		visible: {
			type: Boolean,
			default: true,
		},
		printOutToday: {
			type: Boolean,
			default: false,
		}
	},
	template,
	data: (): Data => {
		return {
			pickedDate: '',
			specificDateIndex: 0,
		}
	},
	created() {
		const thatAny = this as any;

		thatAny.update();
	},
	mounted() {
	},
	destroyed() {
	},
	methods: {
		update() {
			const thatAny = this as any;

			if (!thatAny.visible) return;

			if (!thatAny.hasSpecificDates) {
				this.setDate(thatAny.value || thatAny.default || DateTime.local().toISODate());
			}

			this.onChange();
		},
		setDate(date: string) {
			const that = this as unknown as Data;

			that.pickedDate = date;
		},
		onChange() {
			const that = this as unknown as Data;
			const thatAny =  this as any;

			const date = thatAny.hasSpecificDates ? thatAny.dates[that.specificDateIndex] : that.pickedDate;
			thatAny.$emit('input', date);
		},
		previous() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (thatAny.hasSpecificDates) {
				that.specificDateIndex = Math.max(0, that.specificDateIndex - 1);
			} else {
				const currentPickedDate = DateTime.fromISO(that.pickedDate);
				that.pickedDate = currentPickedDate.minus({ days: 1 }).toISODate();
			}

			this.onChange();
		},
		next() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			if (thatAny.hasSpecificDates) {
				that.specificDateIndex = Math.min(thatAny.dates.length - 1, that.specificDateIndex + 1);
			} else {
				const currentPickedDate = DateTime.fromISO(that.pickedDate);
				that.pickedDate = currentPickedDate.plus({ days: 1 }).toISODate();
			}

			this.onChange();
		},
	},
	computed: {
		hasSpecificDates() {
			const thatAny = this as any;

			return thatAny.dates && thatAny.dates.length;
		},
		displayValue() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			const pickedDate = thatAny.hasSpecificDates ? thatAny.dates[that.specificDateIndex] : that.pickedDate;
			const now = thatAny.$store.getters['now'];
			if (thatAny.printOutToday && pickedDate === now) {
				return 'idag';
			} else {
				return DateTime.fromISO(pickedDate).toLocaleString({ locale: 'sv-SE', weekday: 'long', day: 'numeric', month: 'long'});
			}
		}
	},
	components: {
	},
	watch: {
		visible() {
			const thatAny = this as any;
			thatAny.update();
		},
		value() {
			const thatAny = this as any;
			const that = this as unknown as Data;

			if (thatAny.value !== that.pickedDate) {
				thatAny.update();
			}
		}
	}
};
