import { WorksheetDetails, RawFormData, WorksheetData } from '@/models';
import { removeIndentation } from '@/other/utils';
import worksheetsService from '@/services/worksheetsService';
import showdown from 'showdown';

const converter: showdown.Converter = new showdown.Converter();

export function formatContainerContent(worksheet: WorksheetDetails, container: HTMLDivElement): Promise<void> {
	// Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
	container.innerHTML = converter.makeHtml(worksheet.text);

	return new Promise(resolve => resolve());
}

export function formatSectionContent(sectionEl: HTMLElement, element: HTMLElement): Promise<void> {
	// Convert markdown internally in each HTML section
	sectionEl.innerHTML = converter.makeHtml(removeIndentation(element.innerHTML).trim());

	// Run markdown convertion for tips content
	const tips = sectionEl.querySelectorAll('div.tip');
	for (const tip of tips) {
		tip.innerHTML = converter.makeHtml(tip.textContent || '');
	}

	// Set up buttons with classes
	const buttons = sectionEl.querySelectorAll('button');
	for (const btn of buttons) {
		btn.classList.add('btn', 'btn-block', 'btn-primary', 'mb-2');
	}

	return new Promise(resolve => resolve());
}

export async function loadDataToForm(worksheet: WorksheetDetails, document: Document): Promise<void> {
	// Get worksheet data from database to set to inputs, textareas etc
	const worksheetData = await worksheetsService.getContentData(
		worksheet.moduleId,
		worksheet.id,
	);

	const dataElements = document.querySelectorAll('input,textarea,select');

	dataElements.forEach(dataElement => {
		// We typecast to HTMLInputElement because a normal HTMLElement does not have the value property...
		const dataInputElement = dataElement as HTMLInputElement;
		const elName = dataElement.attributes.getNamedItem('name');

		// If name is missing on this data element, we can not load its content.
		// Cancel handling this element with a return
		if (!elName || !elName.value) { return; }

		if (worksheetData[worksheet.namespace] && worksheetData[worksheet.namespace][elName.value]) {
			dataInputElement.value = worksheetData[worksheet.namespace][elName.value];
		}
	});
}

export async function saveDataFromForm(worksheet: WorksheetDetails, document: Document): Promise<void> {
	const formData = {} as RawFormData;

	// Find all data elements
	const dataElements = document.querySelectorAll('input,textarea,select');

	dataElements.forEach(dataElement => {
		// We typecast to HTMLInputElement because a normal HTMLElement does not have the value property...
		const dataInputElement = dataElement as HTMLInputElement;
		const elName = dataElement.attributes.getNamedItem('name');

		// If name is missing on this data element, we can not save its content.
		// Cancel handling this element with a return
		if (!elName || !elName.value) { return; }

		formData[elName.value] = dataInputElement.value as string;
	});

	// Get namespace
	// Check if input has data-namespace, otherwise default to our current namespace
	const data = {} as WorksheetData;
	data[worksheet.namespace] = formData;

	await worksheetsService.saveContentData(
		worksheet.moduleId,
		worksheet.id,
		data,
	);
}
