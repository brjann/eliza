// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { DateTime } from 'luxon';

const template = /*html*/`
<div class="d-flex flex-column">
	<span>{{ startDateLabel }} {{ startDate }}</span>
	<span>{{ endDateLabel }} {{ endDate }}</span>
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
			return DateTime.fromISO(this.treatmentInfo.startDate)
				.toLocaleString({locale: 'sv-SE', day: 'numeric', month: 'short', year: 'numeric'});
		},
		endDate(): string {
			return DateTime.fromISO(this.treatmentInfo.endDate)
				.toLocaleString({locale: 'sv-SE', day: 'numeric', month: 'short', year: 'numeric'});
		}
	}
};
