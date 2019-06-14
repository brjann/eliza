<template>
	<div id="app">
		<div id="content">
			<router-view/>
		</div>
		<div id="footer">
			<router-link to="/">
				<font-awesome-icon icon="dot-circle"></font-awesome-icon>
				<span>Huvudspår</span>
			</router-link>

			<router-link to="/key-excercises">
				<font-awesome-icon icon="key"></font-awesome-icon>
				<span>Nyckelövningar</span>
			</router-link>

			<router-link to="/profile">
				<font-awesome-icon icon="user"></font-awesome-icon>
				<span>Min profil</span>
			</router-link>
		</div>
	</div>
</template>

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
	overflow: scroll;
	padding: 0;
	margin: 0;
}

#footer {
	background-color: $footer-background-color;
	display: flex;
	flex-grow: 0;
}

	#footer a {
		border-right: 1px solid $footer-item-border-color;
		color: $footer-inactive-text-color;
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
			background-color: $footer-active-background-color;
			color: $footer-active-text-color;
		}

		#footer a span {
			padding-top: 1vw;
		}
</style>
