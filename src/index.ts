import Vue from 'vue';
import router from './router';
import Vue2TouchEvents from 'vue2-touch-events';
import Notifications from 'vue-notification';
import velocity from 'velocity-animate';

import saveNotification from './components/saveNotification';

Vue.use(Vue2TouchEvents);
Vue.use(Notifications, { velocity });

const app = new Vue({
	// @ts-ignore
	router,
	components: {
		saveNotification
	}
});

app.$mount('#app');
