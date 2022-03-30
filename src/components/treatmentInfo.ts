// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

const template = /*html*/`
<div class="d-flex flex-column">
	<span v-if="treatmentInfo.startDate">{{ startDateLabel }} {{ startDate }}</span>
	<span v-if="treatmentInfo.endDate">{{ endDateLabel }} {{ endDate }}</span>
	<span v-if="treatmentInfo.limitedAccessEndDate">{{ limitedAccessEndDateLabel }} {{ limitedAccessEndDate }}</span>
</div>`;

type Data = {
}

export default {
	props: {
		startDateLabel: {
			type: String,
			default: 'Startdatum:',
		},
		endDateLabel: {
			type: String,
			default: 'Slutdatum:',
		},
		limitedAccessEndDateLabel: {
			type: String,
			default: 'Inloggning möjlig till:',
		},
	},
	template,
	data(): Data {
		return {
		};
	},
	methods: {
	},
	computed: {
		...mapFields([
			'treatmentInfo',
		]),
		startDate(): string {
			const thatAny = this as any;
			const locale = thatAny.$store.getters.getLocale();
			return DateTime.fromISO(this.treatmentInfo.startDate)
				.toLocaleString({locale, day: 'numeric', month: 'long', year: 'numeric'});
		},
		endDate(): string {
			const thatAny = this as any;
			const locale = thatAny.$store.getters.getLocale();
			return DateTime.fromISO(this.treatmentInfo.endDate)
				.toLocaleString({locale, day: 'numeric', month: 'long', year: 'numeric'});
		},
		limitedAccessEndDate(): string {
			const thatAny = this as any;
			const locale = thatAny.$store.getters.getLocale();
			return DateTime.fromISO(this.treatmentInfo.limitedAccessEndDate)
				.toLocaleString({locale, day: 'numeric', month: 'long', year: 'numeric'});
		}
	}
};
