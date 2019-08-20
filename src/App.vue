<template>
	<div id="app">
		<div id="content">
			<router-view/>
		</div>
		<div id="footer">
			<router-link to="/">
				<Huvudspar></Huvudspar>
				<span>Huvudspår</span>
			</router-link>

			<router-link to="/key-exercises">
				<Nyckelovningar></Nyckelovningar>
				<span>Nyckelövningar</span>
			</router-link>

			<router-link to="/profile">
				<Minprofil></Minprofil>
				<span>Min profil</span>
			</router-link>
		</div>
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import { createDecorator } from 'vue-class-component';
import Huvudspar from '@/assets/icons/huvudspar.svg';
import Minprofil from '@/assets/icons/minprofil.svg';
import Nyckelovningar from '@/assets/icons/nyckelovningar.svg';

@Component({
	components: {
		Huvudspar,
		Minprofil,
		Nyckelovningar,
	},
})
export default class App extends Vue {
}
</script>

<style lang="scss">
@import './assets/style.scss';

#app {
	display: flex;
	height: 100%;
	flex-direction: column;
}

#content {
	flex-grow: 1;
	height: 100%;
	width: 100%;
	overflow-y: scroll;
	overflow-x: hidden;
	padding: 0;
	margin: 0;
}

#footer {
	background-color: $bluegreen-dark;
	display: flex;
	flex-grow: 0;
}

	#footer a {
		border-right: 1px solid $blue-dark;
		color: white;
		display: flex;
		width: 33.33vw;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex-grow: 1;
		height: 15.5vw;
		font-size: 3vw;
		font-weight: 700;
	}

		#footer a:hover {
			text-decoration: none;
		}

		#footer a:last-child {
			border-right: 0;
		}

		#footer a.router-link-exact-active {
			background-color: $orange-medium;
			color: $white;
		}

		#footer a span {
			padding-top: 1vw;
		}

		#footer a svg {
			width: 5vw;
			height: 5vw;
		}

		@media (orientation: landscape) {
			#footer a {
				height: 15.5vh;
				font-size: 3vh;
			}

				#footer a span {
					padding-top: 1vh;
				}

				#footer a svg {
					width: 5vh;
					height: 5vh;
				}
		}
</style>
