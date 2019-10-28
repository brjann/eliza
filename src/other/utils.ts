/**
 * Remove all indentation from content
 *
 * @param content Content to have its indentation removed
 * @return string
 */
export function removeIndentation(content: string): string {
	const contentLines = content.split(/\r|\n/);
	let returnStr = '';

	for (let i = 0; contentLines.length !== i; i++) {
		const contentLine = contentLines[i];

		returnStr += contentLine.trimLeft() + '\n';
	}

	return returnStr;
}
