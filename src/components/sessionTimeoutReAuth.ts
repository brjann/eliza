import popup from './popup';
import popupPage from './popupPage';

import eventBus from '../other/eventBus';
import bassApi from '../services/bassApi';
import { TranslationKey } from '../models/translation';

const template = `
	<div>
		<popup id="sessionTimeoutPopup" no-close>
			<popup-page id="popup-page-0" slot=popupPageSlot>
				<p>
					<strong>{{ sessionTimedOutHeader }}</strong>
				</p>
				<p>{{ sessionTimedOutText }}</p>

				<p v-if="showCountdown">
					{{ countdownDisplay }}
				</p>

				<p class="mt-4">
					<input type="hidden" name="username" value="" />
					<input v-model="password" type="password" :placeholder="enterPasswordText" v-on:keypress.enter="logIn" />
					<span v-if="error" class="c-yellow-medium">{{ error }}</span>
					<button class="btn btn-block btn-primary" @click="logIn">{{ logInText }}</button>
					<button class="btn btn-block btn-secondary" @click="logOut">{{ logOutText }}</button>
				</p>
			</popup-page>
		</popup>

		<popup id="sessionTimeoutRenewPopup" no-close>
			<popup-page id="popup-page-0" slot=popupPageSlot>
				<p>
					<strong>{{ confirmActiveHeader }}</strong>
				</p>
				<p>{{ confirmActiveText }}</p>

				<p v-if="showCountdown">
					{{ countdownDisplay }}
				</p>

				<p class="mt-4">
					<span v-if="error" class="c-yellow-medium">{{ error }}</span>
					<button class="btn btn-block btn-primary" @click="renew">{{ confirmActiveLabel }}</button>
					<button class="btn btn-block btn-secondary" @click="logOut">{{ logOutText }}</button>
				</p>
			</popup-page>
		</popup>
	</div>
`;

type Data = {
	active: boolean,
	password: string,
	error: string,
	hardTimeoutSec: number,
	showCountdown: boolean,
};

let countdownInterval: NodeJS.Timeout;

export default {
	props: {
	},
	template,
	data: (): Data => {
		return {
			active: false,
			password: '',
			error: '',
			hardTimeoutSec: 0,
			showCountdown: false,
		}
	},
	created() {
		const thatAny = this as any;

		countdownInterval = setInterval(thatAny.handleCountDown, 1000);

		eventBus.$on('sessionTimeoutReAuth', thatAny.onSessionTimeoutReAuth);
		eventBus.$on('sessionTimeoutRenew', thatAny.onSessionTimeoutRenew);
	},
	mounted() {
	},
	destroyed() {
		const thatAny = this as any;

		clearInterval(countdownInterval);

		eventBus.$off('sessionTimeoutReAuth', thatAny.onSessionTimeoutReAuth);
		eventBus.$off('sessionTimeoutRenew', thatAny.onSessionTimeoutRenew);
	},
	methods: {
		handleCountDown() {
			const that = this as unknown as Data;

			that.hardTimeoutSec = Math.max(0, that.hardTimeoutSec - 1);
		},
		onSessionTimeoutReAuth(hardTimeoutSec: number) {
			const that = this as unknown as Data;

			if (that.active) return;

			that.hardTimeoutSec = hardTimeoutSec || 0;
			that.showCountdown = that.hardTimeoutSec !== -1;
			that.password = '';
			that.active = true;
			eventBus.$emit('showPopup', 'sessionTimeoutPopup');
		},
		onSessionTimeoutRenew(hardTimeoutSec: number) {
			const that = this as unknown as Data;

			if (that.active) return;

			that.hardTimeoutSec = hardTimeoutSec || 0;
			that.showCountdown = that.hardTimeoutSec !== -1;
			that.password = '';
			that.active = true;
			eventBus.$emit('showPopup', 'sessionTimeoutRenewPopup');
		},
		async logIn() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			const reAuthResponse = await bassApi.reAuth(that.password);

			location.reload();

			if (!reAuthResponse.successful) {
				if (reAuthResponse.error === '422') {
					that.error = thatAny.$store.getters.getTranslation(TranslationKey.auth_logInFailedWrongPassword);
				} else if (reAuthResponse.error === '429') {
					const template = thatAny.$store.getters.getTranslation(TranslationKey.auth_logInFailedTooManyTries);
					that.error = template
						.replace('{}', reAuthResponse.retryCooldownSec ?? '-');
				} else {
					that.error = thatAny.$store.getters.getTranslation(TranslationKey.auth_logInFailed);
				}

			} else {
				that.password = '';
				that.error = '';
				that.active = false;
				eventBus.$emit('hidepopups', 'sessionTimeoutPopup');
			}
		},
		async renew() {
			const that = this as unknown as Data;
			const thatAny = this as any;

			const result = await bassApi.renew();

			if (!result) {
				that.error = thatAny.$store.getters.getTranslation(TranslationKey.auth_confirmActiveFailed);
			} else {
				that.error = '';
				that.active = false;
				eventBus.$emit('hidepopups', 'sessionTimeoutRenewPopup');
			}
		},
		async logOut() {
			await fetch('/api/logout', { method: 'POST', credentials: 'include' });
			location.replace('/');
		}
	},
	computed: {
		countdownDisplay(): string {
			const that = this as unknown as Data;
			const thatAny = this as any;
			const minutes = Math.floor(that.hardTimeoutSec / 60);
			const seconds = that.hardTimeoutSec % 60;
			const template = thatAny.$store.getters.getTranslation(TranslationKey.auth_logOutCountdown);
			const result = template
				.replace('{}', `${minutes}`)
				.replace('{}', `${seconds}`)

			return result;
		},
		sessionTimedOutHeader(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_sessionTimedOutHeader);
		},
		sessionTimedOutText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_sessionTimedOutText);
		},
		confirmActiveHeader(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_confirmActiveHeader);
		},
		confirmActiveText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_confirmActiveText);
		},
		confirmActiveLabel(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_confirmActive);
		},
		enterPasswordText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_enterPassword);
		},
		logInText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_logIn);
		},
		logOutText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.auth_logOut);
		},
	},
	components: {
		popup,
		popupPage
	},
};
