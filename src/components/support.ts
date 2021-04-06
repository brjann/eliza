// @ts-ignore
import { mapFields } from 'vuex-map-fields';

const template = /*html*/`
<div>
	<slot v-if="!hasLimitedAccess"></slot>
	<span v-else>{{limitedAccessLabel}}</span>
</div>`;

type Data = {
}

export default {
	props: {
		limitedAccessLabel: {
			type: String,
			default: 'Nu är din period slut och du kan inte längre få teknisk hjälp',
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
		hasLimitedAccess(): boolean {
			const thatAny = this as any;

			return thatAny.treatmentInfo.limitedAccess;
		}
	}
};
