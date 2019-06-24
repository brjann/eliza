<template>
	<div class="popup" :id="id">
		<div class="background"></div>
		<div class="content" ref="content"></div>
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import { WorksheetDetails } from '@/models';
import showdown from 'showdown';
import { removeIndentation, hidePopups } from '@/other/utils';
import { saveDataFromForm } from '@/other/worksheet';

const converter: showdown.Converter = new showdown.Converter();

@Component({})
export default class Popup extends Vue {
	@Prop() public worksheet!: WorksheetDetails;
	@Prop() public content!: string;
	@Prop() public id!: string;

	public async mounted() {
		this.content = converter.makeHtml(removeIndentation(this.content || ''));

		// Wait for refs to be mounted
		await Vue.nextTick();

		const contentContainer = this.$refs.content as HTMLDivElement;

		contentContainer.innerHTML = this.content;

		// Set button classes and actions
		contentContainer.querySelectorAll('button').forEach(element => {
			const btn = element as HTMLButtonElement;
			btn.classList.add('btn', 'btn-block', 'btn-primary', 'mb-2');

			const actions = btn.dataset.action ? btn.dataset.action.split(',') : [];

			btn.addEventListener('click', e => {
				e.preventDefault();

				if (actions.includes('hidepopups')) { hidePopups(); }
				if (actions.includes('save')) { saveDataFromForm(this.worksheet, document); }
			});
		});
	}
}

// Not sure why we do this...
Vue.extend(Popup);
</script>

<style lang="scss">
@import '../assets/_variables.scss';
</style>
