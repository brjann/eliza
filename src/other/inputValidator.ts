type ValidatorFunc = (value: any) => boolean;

class InputValidator {
	private validators: Map<string, Map<string, ValidatorFunc>> = new Map();

	public register(namespace: string, name: string, func: ValidatorFunc) {
		const nsValidators = this.validators.get(namespace) || new Map<string, ValidatorFunc>();
		nsValidators.set(name, func);
		this.validators.set(namespace, nsValidators);
	}

	public deregister(namespace: string, name: string) {
		const nsValidators = this.validators.get(namespace);
		if (nsValidators) {
			nsValidators.delete(name);
			if (nsValidators.size === 0) {
				this.validators.delete(namespace);
			}
		}
	}

	public validate(namespace: string, name: string, value: any): boolean {
		const nsValidators = this.validators.get(namespace);
		if (!nsValidators) {
			return true;
		}

		const validator = nsValidators.get(name);
		if (!validator) {
			return true;
		}

		return validator(value);
	}
}

export default new InputValidator();

