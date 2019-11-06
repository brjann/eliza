import popupPage from './popupPage';
import eventBus from '../other/eventBus';

const template = /*html*/`
	<div class="popup" :id="id">
		<div class="background"></div>
		<img src="icons/close.svg" alt="Stäng" class="icon-popup-close" @click="close"/>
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
		close() {
			eventBus.$emit('hidepopups');
		}
	}
};
