import { removeIndentation } from './utils';
import marked from 'marked';

/**
 * Format the main worksheet content text
 *
 * Transforms from markdown to HTML and does some tweaks
 */
function formatWorksheetText(content: string, flavour: string, namespace: string): string {
	let returnStr = '';

	if (!['carousel', 'key-exercise', 'progress-key-exercise'].includes(flavour)) {
		return 'Flavour not supported';
	}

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

	// Set h1:s and sections
	let sectionIndex = 0;
	container.childNodes.forEach(el => {
		if (el.nodeName === 'H1') {
			returnStr += /*html*/`<h1 class="header" id="section_heading_${sectionIndex}">${el.textContent}</h1>`;
		} else if (el.nodeName === 'SECTION') {
			const sectionEl = el as HTMLDivElement;

			// Output title as a H1
			const sectionTitle = sectionEl.getAttribute('title');
			let sectionTitleHtml = '';
			if (sectionTitle) {
				sectionTitleHtml = /*html*/`<h1 class="header" id="section_heading_${sectionIndex}">${sectionTitle}</h1>`;
			}

			const sectionCardClasses = ['card', 'container']
			if (flavour === 'carousel') sectionCardClasses.push('eliza-carousel-item');

			returnStr += /*html*/`
				<div class="section" :class="{ 'stretch-height': isLastVisibleSection(${sectionIndex}) }" v-if="isSectionVisible(${sectionIndex})">
					${sectionTitleHtml}
					<div class="${sectionCardClasses.join(' ')}">
						${formatSectionContent(sectionEl.innerHTML, sectionIndex, namespace)}
					</div>
				</div>`;

			sectionIndex++;
		}
	});

	// Set popup divs
	// We do this in a forEach() of itself because we want them at the bottom
	container.childNodes.forEach(el => {
		if (el.nodeName === 'POPUP') {
			const popupEl = el as HTMLElement;

			popupEl.innerHTML = formatSectionContent(popupEl.innerHTML, 0 /* dummy value for now*/, namespace);

			popupEl.setAttribute('v-if', `showPopup === '${popupEl.id}'`);

			// Create popup-pages
			const pages: HTMLElement[] = [];
			popupEl.querySelectorAll('popup-page').forEach(pageEl => {
				const page = document.createElement('popup-page');
				for (const attribute of pageEl.attributes) {
					page.setAttribute(attribute.name, attribute.value);
				}
				page.setAttribute('slot', 'popupPageSlot');
				page.id = `popup-page-${pages.length}`;
				page.innerHTML = pageEl.innerHTML;
				pages.push(page);
			});

			// Alway create at least 1 page
			if (!pages.length) {
				const firstPlace = popupEl.hasAttribute('firstPlace');
				const page = document.createElement('popup-page');

				if (firstPlace) page.setAttribute('first-place', '');

				page.setAttribute('slot', 'popupPageSlot');
				page.id = `popup-page-0`;
				page.innerHTML = popupEl.innerHTML;
				popupEl.innerHTML = '';
				pages.push(page);
			}

			pages.forEach(page => popupEl.appendChild(page));

			returnStr += popupEl.outerHTML;
		}
	});

	return returnStr;
}

function formatSectionContent(content: string, sectionIndex: number, namespace: string): string {
	let returnStr = '';

	// We need a container to be able to query the DOM in it
	const container = document.createElement('div');

	// Convert markdown to HTML
	container.innerHTML = marked(removeIndentation(content).trim());

	// Set up buttons with classes and actions
	const buttons = container.querySelectorAll('button');
	for (let i = 0; buttons.length !== i; i++) {
		const btn = buttons[i];
		btn.classList.add('btn', 'btn-block', 'btn-primary', 'mb-2', 'mt-2');

		// Bind the actions to an actual method call in the component
		if (btn.dataset && btn.dataset.action) {
			if (btn.dataset.popupid) {
				btn.setAttribute('v-on:click', `action('${btn.dataset.action}','${sectionIndex}', '${btn.dataset.popupid}')`);
			} else {
				btn.setAttribute('v-on:click', `action('${btn.dataset.action}','${sectionIndex}')`);
			}
		}
	}

	/**
	 * Formatting problemsolving
	 */
	// Remove wrapping <p> around problemsolving-tags
	// and add formData prop
	container.innerHTML = container.innerHTML
		.replace(/\<p\>\<problemsolving/g, '<problemsolving')
		.replace(/\<\/p\>\<\/problemsolving\>/g, '</problemsolving>');

	// If text and img-tags are present at the same time in a p
	// set a class on the img-tag since this is not selectable with css-selectors
	const paragraphs = container.querySelectorAll('p');
	for (let i = 0; paragraphs.length !== i; i++) {
		const paragraph = paragraphs[i];
		let foundText = false;
		for (let i2 = 0; paragraph.childNodes.length !== i2; i2++) {
			const childNode = paragraph.childNodes[i2];
			// @ts-ignore
			if (childNode.nodeName === '#text' && childNode.data.trim() !== '') {
				foundText = true;
			}
		}

		// Only set special class attributes if there is a single image in the paragraph
		const imgs = paragraph.querySelectorAll('img');
		if (imgs.length === 1) {
			const img = imgs[0] as HTMLImageElement;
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

	// Bind actions on input elements
	for (const element of container.querySelectorAll('input, textarea, select')) {
		const inputElement = element as HTMLInputElement;

		if (inputElement.dataset && inputElement.dataset.enterAction) {
			if (inputElement.dataset.popupid) {
				inputElement.setAttribute('v-on:keypress.enter', `action('${inputElement.dataset.enterAction}','${sectionIndex}', '${inputElement.dataset.popupid}')`);
			} else {
				inputElement.setAttribute('v-on:keypress.enter', `action('${inputElement.dataset.enterAction}','${sectionIndex}')`);
			}
		}
	}

	for (const element of container.querySelectorAll('div.bubble')) {
		if (!element) continue;

		const bubbleDivElement = element as HTMLDivElement;
		const bubbleElement = document.createElement('bubble')

		let topText: string = '';
		let bubbleSlot: string = '';

		bubbleDivElement.innerHTML = marked(removeIndentation(bubbleDivElement.innerHTML.trim()));

		bubbleDivElement.childNodes.forEach(bubbleChildNode => {
			if (bubbleChildNode.nodeType === 1) {
				const bubbleNode = bubbleChildNode as HTMLElement;
				if (!topText) {
					topText = bubbleNode.innerHTML;
				} else {
					bubbleSlot += bubbleNode.outerHTML;
				}
			}
		});

		bubbleElement.setAttribute('top-text', topText);
		bubbleElement.id = bubbleDivElement.id;

		if (bubbleDivElement.classList.contains('collapsable')) {
			bubbleElement.setAttribute('collapsable', 'collapsable');
		}

		bubbleElement.innerHTML = bubbleSlot;
		bubbleDivElement.outerHTML = bubbleElement.outerHTML;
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
		if (childNode.nodeType !== 1) {
			return;
		}

		const node = childNode as HTMLElement;

		if (node.nodeName === 'INPUT') {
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
		} else if (node.nodeName === 'PROBLEMSOLVING') {
			// Forward action_popup event
			node.setAttribute('v-on:action_popup', 'action_popup');
			node.setAttribute('namespace', namespace);

			// Find all bubbles and inject them as attributes to problemsolving
			for (const element of node.querySelectorAll('bubble')) {
				node.setAttribute(element.id, element.outerHTML);
				node.removeChild(element);
			}

			returnStr += node.outerHTML;
		} else {
			returnStr += node.outerHTML;
		}
	});

	return returnStr;
}


export {
	formatWorksheetText,
	formatSectionContent
};
