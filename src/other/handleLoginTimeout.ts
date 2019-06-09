/**
 * Handle login timeouts
 */

export default function handleLoginTimeout(response: any): void {
	throw new Error('Password needs to be reentered');
}
