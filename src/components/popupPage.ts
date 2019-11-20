const template = /*html*/`
	<div class="popup-page" :class="{ 'has-icon': firstPlace || done }">
		<div class="content"><slot></slot></div>
		<img src="icons/1st_place.svg" alt="First place" class="icon-first-place" v-if="firstPlace" />
		<img src="icons/done.svg" alt="Done" class="icon-first-place" v-if="done" />
	</div>`;

export default {
	props: {
		firstPlace: Boolean,
		done: Boolean
	},
	template
};
