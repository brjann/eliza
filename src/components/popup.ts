import popupPage from './popupPage';

const template = /*html*/`
	<div class="popup" :id="id">
		<div class="background"></div>
		<div class="content" v-for="page in pages">
			<slot :name="page"></slot>
		</div>
	</div>`;

export default {
	props: {
		id: String,
	},
	components: {
		popupPage,
	},
	computed: {
		pages() : string[] {
			// @ts-ignore
			return Object.keys(this.$slots);
		}
	},
	template,
	methods: {
	}
};
