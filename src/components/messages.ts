// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { Message } from '../models';
import VueScrollTo from 'vue-scrollto';

import bassApi from '../services/bassApi';

import subSection from './subSection';
import { DateTime } from 'luxon';
import { TranslationKey } from '../models/translation';

const template = /*html*/`
<div>
	<div class="messages">
		<div class="header"><h1 class="text-uppercase">{{ messagesHeader }}</h1></div>

		<div id="messages-card" class="card container">
			<div v-if="messages.length"class="messages-list">
				<div class="message" :class="[getMessageClass(message)]" v-for="message in messages">
					<div class="message-text"><span>{{message.message}}</span></div>
					<div class="message-info mt-2"><span>{{ sentText }} {{displayDateTime(message.sendDateTime)}} {{ sentByText }} {{displaySenderName(message.senderName)}}</span></div>
				</div>
			</div>
			<div v-else>
				<span>{{ noMessagesText }}</span>
			</div>

			<div id="end">
				<div v-if="sendMessages" class="card-content mt-5">
					<label for="message_textarea"><strong>{{ newMessageText }}</strong></label>
					<textarea v-model="sendMessageText" id="message_textarea" rows="3" placeholder="Text"></textarea>
					<button class="btn btn-primary mt-3 mb-3" @click="onSend">{{ sendText }}</button>
				</div>
			</div>
		</div>
	</div>
</div>`;

type Data = {
	loaded: boolean,
	messages: Message[],
	refreshTimeout: NodeJS.Timeout | null,
	readTimeouts: NodeJS.Timeout[],
	sendMessageText: string,
};

export default {
	template,
	data: (): Data => {
		return {
			loaded: false,
			messages: [],
			refreshTimeout: null,
			readTimeouts: [],
			sendMessageText: '',
		}
	},
	async created() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		await thatAny.$store.dispatch('load');
		await thatAny.loadMessages();

		that.refreshTimeout = setInterval(() => {
			thatAny.loadMessages();
		}, 5000);

		that.loaded = true;
		thatAny.isProfileMenuActive = true;
	},
	mounted() {
	},
	destroyed() {
		const that = this as unknown as Data;
		const thatAny = this as any;

		if (that.refreshTimeout) {
			clearInterval(that.refreshTimeout);
		}

		for (const timeout of that.readTimeouts) {
			clearTimeout(timeout);
		}

		thatAny.isProfileMenuActive = false;
	},
	methods: {
		async onSend() {
			const that = this as unknown as Data;

			if (!that.sendMessageText || !that.sendMessageText.trim()) return;

			await bassApi.postMessage(that.sendMessageText);
			that.sendMessageText = '';
			await this.loadMessages();
		},
		setReadTimeout(messages: Message[]) {
			const that = this as unknown as Data;
			const thatAny = this as any;

			const timeout = setTimeout(() => {
				thatAny.readMessages(messages);
			}, 5000);

			that.readTimeouts.push(timeout)
		},
		async loadMessages() {
			const that = this as unknown as Data;
			const messages = await bassApi.getMessages();

			if (messages.length !== that.messages.length) {
				const newAndUnread = messages.filter(m => !!m.unread && !that.messages.some(m2 => m.messageId === m2.messageId));
				this.setReadTimeout(newAndUnread);

				that.messages = [
					...that.messages,
					...messages.slice(that.messages.length)
				];
			}
		},
		getMessageClass(message: Message) {
			const { senderType, unread } = message;
			const result = [];

			if (senderType === 'participant') {
				result.push('participant');
			} else {
				result.push('therapist');
			}

			if (unread) {
				result.push('unread');
			}

			return result;
		},
		async readMessages(messages: Message[]) {
			const thatAny = this as any;
			const putRequests = [];
			for (const message of messages) {
				message.unread = false;
				putRequests.push(bassApi.putMessageRead(message.messageId));
			}

			await Promise.all(putRequests);

			thatAny.$store.dispatch('loadTreatmentInfo');
		},
		displaySenderName(sender: string) {
			if (!sender) {
				const thatAny = this as any;
				const label: string = thatAny.$store.getters.getTranslation(TranslationKey.messages_authorMe)
				return label.toLowerCase();
			}

			return sender;
		},
		displayDateTime(dateTime: string) {
			const thatAny = this as any;
			const dateObj = DateTime.fromISO(dateTime);

			const today = DateTime.fromISO(thatAny.now).toISODate();
			const date = dateObj.toISODate();
			const dateDisplay = (date === today)
				? thatAny.$store.getters.getTranslation(TranslationKey.general_today)
				: date;

			const locale = thatAny.$store.getters.getLocale();
			const time = dateObj.toLocaleString({ locale, hour: '2-digit', minute: '2-digit'});

			const result = `${dateDisplay} ${time}`;

			return result;
		}
	},
	computed: {
		...mapFields([
			'treatmentInfo.sendMessages',
			'isProfileMenuActive',
		]),
		now(): string {
            const thatAny = this as any;

            return thatAny.$store.getters['now'];
		},
		messagesHeader(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.messages_messages);
		},
		noMessagesText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.messages_noMessages);
		},
		sendText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.messages_send);
		},
		sentText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.messages_sent);
		},
		sentByText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.messages_by).toLowerCase();
		},
		newMessageText(): string {
			const thatAny = this as any;
			return thatAny.$store.getters.getTranslation(TranslationKey.messages_newMessage);
		},
	},
	components: {
		subSection,
	},
	updated: function() {
		// @ts-ignore
		VueScrollTo.scrollTo('#end', 200, { container: '#content' });
	}
};
