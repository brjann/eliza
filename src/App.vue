<template>
  <div id="app">
    <div id="content">
      <div id="header">
        Huvudspår
      </div>
      <router-view/>
    </div>
    <div id="footer">
      <router-link to="/">
        <font-awesome-icon icon="dot-circle"></font-awesome-icon>
        Huvudspår
      </router-link>

      <router-link to="/key-excercises">
        <font-awesome-icon icon="key"></font-awesome-icon>
        Nyckelövningar
      </router-link>

      <router-link to="/profile">
        <font-awesome-icon icon="user"></font-awesome-icon>
        Min profil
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
}

#header {
  background-color: $header-background-color;
  color: #fff;
  letter-spacing: 1px;
  line-height: 60px;
  text-align: center;
  text-transform: uppercase;
}

#footer {
  background-color: $footer-background-color;
  display: flex;
  flex-grow: 0;
  font-size: 12px;
}

#footer a {
  border-right: 1px solid $footer-item-border-color;
  color: $footer-inactive-text-color;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-grow: 1;
  height: 50px;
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
</style>
