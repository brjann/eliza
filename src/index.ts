import Vue from 'vue';
import router from './router';
import Vue2TouchEvents from 'vue2-touch-events'

import saveNotification from './components/saveNotification';

Vue.use(Vue2TouchEvents);

const app = new Vue({
	// @ts-ignore
	router,
	components: {
		saveNotification
	}
});

app.$mount('#app');
