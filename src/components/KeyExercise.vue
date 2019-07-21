<template>
	<div ref="container" class="key-exercises-container"></div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import showdown from 'showdown';
import { WorksheetDetails } from '@/models';
import worksheetsService from '@/services/worksheetsService';
import { getNextSibling, getPreviousSibling, showPopup } from '@/other/utils';
import {
	formatContainerContent,
	formatSectionContent,
	loadDataToForm,
	saveDataFromForm,
} from '@/other/worksheet';

@Component({})
export default class KeyExercise extends Vue {
	@Prop()
	public worksheet!: WorksheetDetails;

	private converter: showdown.Converter = new showdown.Converter();
	private sections: any[] = [];

	public async mounted() {
		if (this.worksheet === null) {
			return;
		}

		// Get main container
		const container = this.$refs.container as HTMLDivElement;

		// Convert container content from markdown to HTML
		await formatContainerContent(this.worksheet, container, this.$router);

		// Convert the content of each seaction
		container.querySelectorAll('section').forEach(el => formatSectionContent(el, el, this.$router));

		// Button actions
		container.querySelectorAll('button').forEach(el => {
			const btn = el as HTMLButtonElement;

			btn.addEventListener('click', e => {
				e.preventDefault();

				const actions = String(btn.dataset.action).split(',');

				if (actions.includes('next')) { this.goToNextH1(e); }
				if (actions.includes('previous')) { this.goToPrevH1(e); }
				if (actions.includes('save')) { saveDataFromForm(this.worksheet, document); }
				if (actions.includes('popup') && btn.dataset.popupid) { showPopup(btn.dataset.popupid); }
				if (actions.includes('next')) { this.goToNextH1(e); }
				if (actions.includes('previous')) { this.goToPrevH1(e); }
				if (actions.includes('complete')) {
					worksheetsService.completeWorksheet(this.worksheet.moduleId, this.worksheet.namespace, this.$router);
				}
			});
		});
	}

	private getClosestH1(el: Element | Event): HTMLHeadingElement {
		let cardContainer;

		if (el instanceof Element) {
			cardContainer = el.closest('section.card') as HTMLDivElement;
		} else if (el instanceof Event) {
			const trueEl = el.target as HTMLButtonElement;
			cardContainer = trueEl.closest('section.card') as HTMLDivElement;
		} else {
			throw new Error('Invalid el type');
		}

		const currentH1 = getPreviousSibling(cardContainer, 'h1') as HTMLHeadingElement;

		if (!currentH1) {
			throw new Error('Current h1 not found, malformed data content');
		}

		return currentH1;
	}

	private goToNextH1(e: Event): void {
		const currentH1 = this.getClosestH1(e);
		const nextH1 = getNextSibling(currentH1, 'h1');

		if (!nextH1) {
			throw new Error('No next h1 found, malformed data content');
		}

		nextH1.scrollIntoView({ behavior: 'smooth' });
	}

	private goToPrevH1(e: Event): void {
		const currentH1 = this.getClosestH1(e);
		const prevH1 = getPreviousSibling(currentH1, 'h1');

		if (!prevH1) {
			throw new Error('No previous h1 found, malformed data content');
		}

		prevH1.scrollIntoView({ behavior: 'smooth' });
	}
}
</script>

<style lang="scss">
@import '../assets/_variables.scss';

.header {
	text-transform: none;
	letter-spacing: 0;
}

</style>