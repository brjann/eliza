import { DateTime } from 'luxon';
import { DateDisplay } from '../models';
import { TranslationKey } from '../models/translation';
import { isoToWeekdayDateMonth } from '../other/utils';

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
		const that = this as unknown as Data;
		const thatAny = this as any;

		if (thatAny.hasSpecificDates) {
			const specificDates: string[] = thatAny.dates;
			const index = specificDates.findIndex(d => d === thatAny.value);

			if (index !== -1) {
				that.specificDateIndex = index;
			}
		}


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
			const thatAny = this as any;

			const date = thatAny.currentDate.date;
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
			const thatAny = this as any;

			const pickedDate :string = thatAny.currentDate.date;
			const pickedDateDisplay :string = thatAny.currentDate.display;
			const now = thatAny.$store.getters['now'];
			if (pickedDateDisplay) {
				const formattedString = pickedDateDisplay.replace('{}', isoToWeekdayDateMonth(pickedDate));

				return formattedString;
			} else if (thatAny.printOutToday && pickedDate === now) {
				const todayLabel = thatAny.$store.getters.getTranslation(TranslationKey.general_today) as string;
				return todayLabel.toLowerCase();
			} else {
				return isoToWeekdayDateMonth(pickedDate);
			}
		},
		currentDate(): DateDisplay {
			const that = this as unknown as Data;
			const thatAny = this as any;

			let pickedDate = '';
			let pickedDateDisplay = '';
			if (thatAny.hasSpecificDates) {
				const specificDateEntry = thatAny.dates[that.specificDateIndex];

				pickedDate = (typeof specificDateEntry === 'string') ? specificDateEntry : specificDateEntry.date;
				pickedDateDisplay = (typeof specificDateEntry === 'string') ? '' : specificDateEntry.display || '';
			} else {
				pickedDate = that.pickedDate;
			}

			return {
				date: pickedDate,
				display: pickedDateDisplay
			};
		},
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
