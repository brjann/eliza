import Vue from 'vue';
import router from './router';

import saveNotification from './components/saveNotification';

const app = new Vue({
	// @ts-ignore
	router,
	components: {
		saveNotification
	}
});

app.$mount('#app');
