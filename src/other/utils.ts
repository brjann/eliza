import marked from 'marked';
import { DateTime } from "luxon";

export const defaultInstanceId = '00000000-0000-0000-0000-000000000000';

export function delay(timeoutMs: number) {
	return new Promise(resolve => setTimeout(resolve, timeoutMs));
}

export function parseMarkdown(root: HTMLElement): string {
	let result = '';

	for (const node of root.childNodes) {
		if (node.nodeType === 1) {
			const element = node as HTMLElement;
			element.innerHTML = parseMarkdown(element);
			result += element.outerHTML;
		} else if (node.nodeType === 3) {
			const element = node as Text;

			if (element.textContent) {
				const parsed = marked(removeIndentation(element.textContent));
				result += parsed;
			}
		}
	}

	return result;
}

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

export function isMobile(): boolean {
	if(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
		return true
	} else {
		return false
	}
}

export async function logout() {
	await fetch('/api/logout', { method: 'POST', credentials: 'include' });
	window.location.href = '/';
}

export function createWorksheetContentKey(instanceId: string) {
	return `instanceData_${instanceId}`;
}

export function isoToShortMonth(date: string) {
	const monthsThreeLetterSe = [ 'jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec' ];
	const dateObj = DateTime.fromISO(date);

	return monthsThreeLetterSe[dateObj.month - 1];
}

export function isoToShortWeekday(date: string) {
	const weekdays = [ 'Må', 'Ti', 'On', 'To', 'Fr', 'Lö', 'Sö'];
	const dateObj = DateTime.fromISO(date);

	return weekdays[dateObj.weekday - 1];
}

export function isoToLongWeekday(date: string) {
	const weekdays = [ 'Må', 'Ti', 'On', 'To', 'Fr', 'Lö', 'Sö'];
	const dateObj = DateTime.fromISO(date);

	return weekdays[dateObj.weekday - 1];
}

export function isoToShortWeekdayDateShortMonth(date: string) {
	const dateObj = DateTime.fromISO(date);

	return `${isoToShortWeekday(date)} ${dateObj.day} ${isoToShortMonth(date)}`;
}

export function isoToDateShortMonth(date: string) {
	const dateObj = DateTime.fromISO(date);

	return `${dateObj.day} ${isoToShortMonth(date)}`;
}

export function isoToWeekdayDateMonth(date: string) {
	const dateObj = DateTime.fromISO(date);
	const result = dateObj.toLocaleString({ locale: 'sv-SE', weekday: 'long', day: 'numeric', month: 'long'});
	const resultFirstUppercase = result[0].toUpperCase() + result.slice(1);

	return resultFirstUppercase;
}

export function isoToDayOfMonthShortMonth(date: string) {
	const dateObj = DateTime.fromISO(date);

	return `${dateObj.day} ${isoToShortMonth(date)}`;
}

export function isSectionEditable(htmlElement: HTMLElement): boolean {
	const hasEditableAttribute = htmlElement.hasAttribute('editable');
	const hasElizaElementThatRequiresEditable = !!htmlElement.querySelectorAll([
		'problem-solving-list',
		'problem-solving',
		'alcohol-list',
		'exposure-list',
	].join(',')).length;

	return hasEditableAttribute || hasElizaElementThatRequiresEditable;
}

export function isSectionEditableNoToggle(htmlElement: HTMLElement): boolean {
	// const hasElizaElementThatRequiresEditableNoToggle = !!htmlElement.querySelectorAll([
	// 	''
	// ].join(',')).length;

	// return hasElizaElementThatRequiresEditableNoToggle;

	return false;
}

export function isNativeInput(element: HTMLElement) {
	return ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.nodeName);
}

export function getName(htmlElement: HTMLElement): string | null {
	let name;
	if (isNativeInput(htmlElement)) {
		const nativeInputElement = htmlElement as HTMLInputElement;
		name = nativeInputElement.name;
	} else {
		name = htmlElement.getAttribute('name');
	}

	return name;
}

export function getTagValue(tagKey: string, tags: string[]): string | undefined {
	for (const tag of tags) {
		if (tag === tagKey) return '';

		const equalSignIndex = tag.indexOf('=');

		if (equalSignIndex === -1) continue;

		const key = tag.substr(0, equalSignIndex);
		const value = tag.substr(equalSignIndex + 1);

		if (key === tagKey) {
			return value.replace('-', ' ');
		}
	}

	return undefined;
}
