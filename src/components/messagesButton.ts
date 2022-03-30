// @ts-ignore
import { mapFields } from 'vuex-map-fields';
import { TranslationKey } from '../models/translation';

const template = /*html*/`
<div v-if="messaging" class="messages-button">
	<div class="position-relative">
		<button class="btn btn-block btn-secondary mb-0" @click="onMessages">{{displayButtonText}}</button>
		<div v-if="newMessage" class="new-message-icon">
			<i class="fas fa-exclamation-circle fa-2x" />
		</div>
	</div>
</div>`;

type Data = {
}

export default {
	props: {
	},
	template,
	data(): Data {
		return {
		};
	},
	methods: {
		onMessages() {
			// @ts-ignore
			this.$router.push('/profile/messages');
		},
	},
	computed: {
		...mapFields([
			'treatmentInfo.messaging',
			'treatmentInfo.newMessage',
			'numberOfNewMessages',
		]),
		displayButtonText(): string {
			const thatAny = this as any;

			let text: string = thatAny.$store.getters.getTranslation(TranslationKey.messages_messages);
			if (thatAny.numberOfNewMessages === 1) text = thatAny.$store.getters.getTranslation(TranslationKey.messages_newMessage);
			else if (thatAny.numberOfNewMessages > 1) text = thatAny.$store.getters.getTranslation(TranslationKey.messages_newMessages);

			text = text.toLowerCase();

			let result = '';
			if (thatAny.numberOfNewMessages) {
				result += `${thatAny.numberOfNewMessages} `;
			}
			result += text;

			return result;
		},
	}
};
