// @ts-ignore
import { mapFields } from 'vuex-map-fields';

const template = /*html*/`
<div class="d-flex flex-column" v-html="privacyNoticeHtml">
</div>`;

type Data = {
}

export default {
	props: {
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
			'privacyNoticeHtml',
		]),
	}
};
