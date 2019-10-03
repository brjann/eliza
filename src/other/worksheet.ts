import { WorksheetDetails } from '../models';
import { removeIndentation } from './utils';
import marked from 'marked';

/**
 * Format the main worksheet content text
 *
 * Transforms from markdown to HTML and does some tweaks
 */
export function formatWorksheetText(content: string, flavour: string): string {
	let returnStr = '';

	// Remove indents from all HTML elements, since marked will treat the content as indented
	// and change it to <code>-tags
	const rawContainer = document.createElement('div');
	rawContainer.innerHTML = content;
	rawContainer.childNodes.forEach(el => {
		if (el.nodeName !== '#text') {
			const thisEl = el as HTMLDivElement;
			thisEl.innerHTML = removeIndentation(thisEl.innerHTML);
		}
	});

	// We need a container to be able to query the DOM in it
	const container = document.createElement('div');

	// Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
	// Use our now un-indented innerHTML of our rawContainer we created above

	container.innerHTML = marked(rawContainer.innerHTML);

	// Set up buttons with classes and actions
	const buttons = container.querySelectorAll('button');
	for (let i = 0; buttons.length !== i; i++) {
		const btn = buttons[i];
		btn.classList.add('btn', 'btn-block', 'btn-primary', 'mb-2');

		// Bind the actions to an actual method call in the component
		if (btn.dataset && btn.dataset.action) {
			if (btn.dataset.popupid) {
				btn.setAttribute('v-on:click', 'action(\'' + btn.dataset.action + '\',\'' + btn.dataset.popupid + '\')');
			} else {
				btn.setAttribute('v-on:click', 'action(\'' + btn.dataset.action + '\')');
			}
		}
	}

	// Set h1:s and sections
	let sectionIndex = 0;
	container.childNodes.forEach(el => {
		if (el.nodeName === 'H1') {
			returnStr += /*html*/`<h1 class="header">${el.textContent}</h1>`;
		} else if (el.nodeName === 'SECTION') {
			sectionIndex++;
			const sectionEl = el as HTMLDivElement;

			if (flavour === 'carousel') {
				returnStr += /*html*/`
					<div class="card eliza-carousel-item container" v-if="${sectionIndex} === sectionIndex">
						${formatSectionContent(sectionEl.innerHTML)}
					</div>`;
			} else if (flavour === 'key-exercise') {
				returnStr += /*html*/`
					<div class="card container">
						${formatSectionContent(sectionEl.innerHTML)}
					</div>`;
			} else {
				returnStr += 'Flavour not supported';
			}
		}
	});

	// Set popup divs
	// We do this in a forEach() of itself because we want them at the bottom
	container.childNodes.forEach(el => {
		if (el.nodeName === 'DIV') {
			const divEl = el as HTMLDivElement;
			if (divEl.classList.contains('popup') && divEl.id) {
				let firstPlace = '';
				if (divEl.classList.contains('firstPlace')) {
					firstPlace = 'firstPlace';
				}

				returnStr += /*html*/`<popup firstPlace="${firstPlace}" id="${divEl.id}" v-if="showPopup === '${divEl.id}'">${divEl.innerHTML}</popup>`;
			}
		}
	});

	return returnStr;
}

/**
 * Format the content in the top level container
 *
 * @param container The DOM Div Element that should contain the data
 */
export async function formatContainerContent(worksheet: WorksheetDetails): Promise<string> {
	const container = document.createElement('div');

	// Convert markdown to HTML in this specific worksheet (outer scope, outside the "cards")
	container.innerHTML = marked(worksheet.text);

	// Set header class on h1:s
	container.querySelectorAll('h1').forEach(el => el.classList.add('header'));

	// Add card class to sections
	container.querySelectorAll('section').forEach(el => el.classList.add('card'));

	return container.innerHTML;
}

export function formatSectionContent(content: string): string {
	let returnStr = '';

	// We need a container to be able to query the DOM in it
	const container = document.createElement('div');

	// Convert markdown to HTML
	container.innerHTML = marked(removeIndentation(content).trim());

	/**
	 * Formatting problemsolving
	 */
	// Remove wrapping <p> around problemsolving-tags
	// and add formData prop
	container.innerHTML
		.replace(/\<p\>\<problemsolving/g, '<problemsolving')
		.replace(/\<\/p\>\<\/problemsolving\>/g, '</problemsolving>');

	// If text and img-tags are present at the same time in a p
	// set a class on the img-tag since this is not selectable with css-selectors
	const paragraphs = container.querySelectorAll('p');
	for (let i = 0; paragraphs.length !== i; i++) {
		const paragraph = paragraphs[i];
		let foundImg = false;
		let foundText = false;
		for (let i2 = 0; paragraph.childNodes.length !== i2; i2++) {
			const childNode = paragraph.childNodes[i2];
			if (childNode.nodeName === 'IMG') {
				foundImg = true;
			// @ts-ignore
			} else if (childNode.nodeName === '#text' && childNode.data.trim() !== '') {
				foundText = true;
			}
		}

		if (foundImg) {
			const img = paragraph.querySelector('img') as HTMLImageElement;
			if (foundText) {
				img.classList.add('with-text');
			} else {
				img.classList.add('without-text');
			}
		}
	}

	// Bind forms to formdata
	const formEls = container.querySelectorAll('input, textarea, select');
	for (let i = 0; formEls.length !== i; i++) {
		const formEl = formEls[i] as HTMLInputElement;

		if (formEl.name) {
			formEl.setAttribute('v-model', 'formData[\'' + formEl.name + '\']');
		}
	}

	// Set span texts
	const texts = container.querySelectorAll('div.input-data');
	for (let i = 0; texts.length !== i; i++) {
		const text = texts[i] as HTMLSpanElement;
		if (text.dataset.formname) {
			text.innerHTML = /*html*/`<span style="font-style: italic;">{{ formData['${text.dataset.formname}'] }}</span>`;
		}
	}

	// Get all elements and set them to the return string
	container.childNodes.forEach(childNode => {
		// Only care about HTML nodes, text nodes here will only be newlines and other whitespaces
		if (childNode.nodeType === 1) {
			const node = childNode as HTMLElement;

			// Handle div.bubble:s
			if (node.nodeName === 'DIV' && node.classList.contains('bubble')) {
				let topText: string = '';
				let bubbleSlot: string = '';

				node.innerHTML = marked(removeIndentation(node.innerHTML.trim()));

				node.childNodes.forEach(bubbleChildNode => {
					if (bubbleChildNode.nodeType === 1) {
						const bubbleNode = bubbleChildNode as HTMLElement;
						if (!topText) {
							topText = bubbleNode.innerHTML;
						} else {
							bubbleSlot += bubbleNode.outerHTML;
						}
					}
				});

				if (node.classList.contains('collapsable')) {
					returnStr += '<bubble collapsable="collapsable" topText="' + topText + '">';
				} else {
					returnStr += '<bubble topText="' + topText + '">';
				}

				returnStr += bubbleSlot + '</bubble>';

			// Replace ranges with the range-component
			} else if (node.nodeName === 'INPUT') {
				const typeAttr = node.attributes.getNamedItem('type');

				if (typeAttr && typeAttr.nodeValue === 'range') {
					const rangeNameAttr = node.attributes.getNamedItem('name');
					const rangeMinAttr = node.attributes.getNamedItem('min');
					const rangeMaxAttr = node.attributes.getNamedItem('max');

					let rangeName;
					let rangeMin = '0';
					let rangeMax = '10';

					if (rangeNameAttr === null) {
						returnStr += 'alert(\'Missing name on an input range\')';
						return;
					} else {
						rangeName = rangeNameAttr.nodeValue;
					}

					if (rangeMinAttr !== null) {
						rangeMin = rangeMinAttr.nodeValue || '0';
					}
					if (rangeMaxAttr !== null) {
						rangeMax = rangeMaxAttr.nodeValue || '10';
					}

					returnStr += /*html*/`<range
						name="${rangeName}"
						min="${rangeMin}"
						max="${rangeMax}"
						:initValue="formData['${rangeName}']"
						:formData="formData"></range>`;
				} else {
					returnStr += node.outerHTML;
				}

			// In all other cases, just add the content to the return string
			} else {
				returnStr += node.outerHTML;
			}
		}
	});

	return returnStr;
}
