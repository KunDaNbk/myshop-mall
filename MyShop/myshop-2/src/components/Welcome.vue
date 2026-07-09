<template>
  <div class="welcome-container">
    <h1>欢迎使用蛋糕甜品店管理系统!</h1>
  </div>
</template>

<script>
export default {
  name: 'Welcome',
  data() {
    return {};
  }
};
</script>

<style lang="less" scoped>
.welcome-container {
  width: 100%;
  height: 85vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-image: url('../assets/Welcome.png');
  background-size: cover;
  background-position: center;
  color: rgb(9, 36, 42);
}

h1 {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 20px;
}
</style>
