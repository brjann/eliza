/**
 * Detect what indentation is used.
 * Will use first whitespace character(s) on the first line
 * that includes other characters than just whitespaces
 *
 * @param content The text block to detect indentation on
 * @param [defaultIndentation='	'] The character(s) to use as indentation of one level
 * @return string - one level of indent
 */
export function detectIndentation(content: string, defaultIndentation = '	'): string {
	// Loop through all rows and break on the first row with non-whitespace characters
	const contentLines = content.split(/\r|\n/);

	for (let i = 0; contentLines.length !== i; i++) {
		const contentLine = contentLines[i];

		if (contentLine.trim() === '') {
			continue;
		}

		let indentStr = '';

		for (let i2 = 0; contentLine[i2] !== undefined; i2++) {
			const character = contentLine[i2];

			if (character.trim() === '') {
				indentStr += character;
			} else {
				return indentStr;
			}
		}
	}

	return defaultIndentation;
}

/**
 * Remove first level of indent from content
 *
 * @param content Content to have its indentation removed
 * @return string
 */
export function removeIndentation(content: string): string {
	const indentStr = detectIndentation(content);
	const contentLines = content.split(/\r|\n/);
	let returnStr = '';

	for (let i = 0; contentLines.length !== i; i++) {
		const contentLine = contentLines[i];

		if (contentLine.substring(0, indentStr.length) === indentStr) {
			returnStr += contentLine.substring(indentStr.length) + '\n';
		} else {
			returnStr += contentLine + '\n';
		}
	}

	return returnStr;
}

export function showPopup(id: string): void {
	const el = document.getElementById(id) as HTMLElement;
	if (!el) {
		throw new Error('Popup with id="' + id + '" not found');
	}
	el.style.display = 'block';
}

export function hidePopups(): void {
	document.querySelectorAll('.popup').forEach(element => {
		const el = element as HTMLElement;
		el.style.display = 'none';
	});
}

export function getNextSibling(el: Element, selector: string): Element | undefined {
	// Get the next sibling element
	let sibling = el.nextElementSibling;

	// If the sibling matches our selector, use it
	// If not, jump to the next sibling and continue the loop
	while (sibling) {
		if (sibling.matches(selector)) {
			return sibling;
		}
		sibling = sibling.nextElementSibling;
	}
}

export function getPreviousSibling(el: Element, selector: string): Element | undefined {
	// Get the previous sibling element
	let sibling = el.previousElementSibling;

	// If the sibling matches our selector, use it
	// If not, jump to the previous sibling and continue the loop
	while (sibling) {
		if (sibling.matches(selector)) {
			return sibling;
		}
		sibling = sibling.previousElementSibling;
	}
}
