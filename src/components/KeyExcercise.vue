<template>
	<div ref="container"></div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import showdown from 'showdown';
import { WorksheetDetails } from '@/models';
import worksheetsService from '@/services/worksheetsService';
import {
	formatContainerContent,
	formatSectionContent,
	loadDataToForm,
	saveDataFromForm,
} from '@/other/worksheet';

@Component({})
export default class KeyExcercise extends Vue {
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
		await formatContainerContent(this.worksheet, container);

		// Change all h1:s to header sections
		// And check so only sections follow h1:s
		container.querySelectorAll('h1').forEach(header => {
			// Setup header
			const transformedHeader = document.createElement('div');
			transformedHeader.classList.add('header');
			transformedHeader.id = `eliza_${header.id}`;
			transformedHeader.innerText = header.innerText;

			container.replaceChild(transformedHeader, header);

			// Setup card
			const section = transformedHeader.nextElementSibling;

			if (section === null || section.tagName.toLowerCase() !== 'section') {
				alert('Worksheet syntax error: Following a h1 (#) must always be a <section>');
				return;
			}
		});

		// Process all <section>s
		container.querySelectorAll('section').forEach((element, index) => {

			// Create card div
			const card = document.createElement('div');
			card.classList.add('card');

			formatSectionContent(card, element);
			container.replaceChild(card, element);

			const buttons = card.querySelectorAll('button');
			const inputs = card.querySelectorAll('input');

			const cardContainer = document.createElement('div');
			cardContainer.classList.add('container');
			cardContainer.appendChild(card);

			// container.replaceChild(cardContainer, section);
		});
	}

	private async saveWorksheetData(data: any): Promise<void> {
		if (this.worksheet) {
			await worksheetsService.saveContentData(
				this.worksheet.moduleId,
				this.worksheet.id,
				data,
			);
		}
	}
}
</script>