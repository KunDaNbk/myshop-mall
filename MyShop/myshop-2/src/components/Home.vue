<template>
  <el-container class="home-container">
    <!-- 头部区域 -->
    <el-header>
      <div>
        <img src="../assets/logo1.png" alt="">
        <!-- 顶部标题 -->
        <span>玲玲蛋糕店</span>
      </div>
      <el-button type="info" @click="logout"> 退出 </el-button>
    </el-header>

    <el-container>
      <el-aside :width="isCollapse ? '64px' : '200px'"> <!--  style="height: calc(100% - 60px)" -->

        <!-- 侧边栏主体区域 -->
        <el-menu background-color="#545c64" text-color="#fff" active-text-color="#409EFF" :collapse="isCollapse"
          :collapse-transition="false" unique-opened router :default-active="activePath">

          <div class="toggle-button" @click="toggleCollapse">
            <i class="el-icon-s-fold" v-if="!isCollapse" style="font-size: 20px"></i>
            <i class="el-icon-s-unfold" v-else style="font-size: 20px"></i>
          </div>

          <!-- 一级菜单 -->
          <el-submenu :index="item.id + ''" v-for="item in menulist" :key="item.id">
            <!-- 一级菜单的模板区 -->
            <template slot="title">
              <!-- 图标 -->
              <i :class="iconsObj[item.id]"></i>
              <!-- 文本 -->
              <span>{{ item.authName }}</span>
            </template>
            <!-- 二级菜单 -->
            <el-menu-item :index="subItem.path" v-for="subItem in item.children" :key="subItem.id"
              @click="saveNavState(subItem.path)">
              <template slot="title">
                <!-- 图标 -->
                <i :class="iconsObj[subItem.id]"></i>
                <!-- 文本 -->
                <span>{{ subItem.authName }}</span>
              </template>
            </el-menu-item>
          </el-submenu>

        </el-menu>
      </el-aside>

      <!-- 右侧内容区域 -->
      <el-main>
        <!-- 路由占位符 -->
        <router-view></router-view>
      </el-main>
    </el-container>
    <!-- 侧边栏 -->

  </el-container>
</template>

<script>
export default {
  name: 'Home',
  data() {
    return {
      menulist: [],
      iconsObj: {
        '125': 'el-icon-s-custom',
        '103': 'el-icon-s-check',
        '101': 'el-icon-s-shop',
        '102': 'el-icon-s-release',
        '145': 'el-icon-s-marketing',
        '110': 'el-icon-user-solid',
        '111': 'el-icon-user-solid',
        '112': 'el-icon-s-check',
        '104': 'el-icon-s-shop',
        '115': 'el-icon-menu',
        '121': 'el-icon-s-grid',
        '107': 'el-icon-s-order',
        '146': 'el-icon-s-data'
      },
      isCollapse: false,
      activePath:'' //被激活的二级菜单链接地址
    }
  },
  methods: {
    // 退出登录方法
    logout() {
      // 清空sessionStorage
      window.sessionStorage.clear()
      // 跳转到登录页面
      this.$router.push('/login')
    },
    async getMenuList() {
      const { data: res } = await this.$http.get('menus')
      if (res.meta.status !== 200) {
        return this.$message.error(res.meta.msg)
      }
      this.menulist = res.data
      // console.log(this.menulist[4].children);

    },
    toggleCollapse() {
      this.isCollapse = !this.isCollapse
    },
    saveNavState(path) {
      //点击二级菜单的时候保存被点击的二级菜单信息
      window.sessionStorage.setItem('activePath', path)
      this.activePath = path
    }
  },
  created() {
    this.getMenuList()
    this.activePath =  window.sessionStorage.getItem('activePath')
  }
}
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped lang="less">
.home-container {
  height: 100%;
}

.el-container {
  height: 100%;
}

.el-header {
  background-color: #373D41;
  padding-left: 5px;
  color: #fff;
  display: flex;
  /* 两端对齐，项目之间的间隔都相等 */
  justify-content: space-between;
  align-items: center;
}

.el-aside {
  background-color: #333744;
}

.el-main {
  background-color: #eaedf1;
}

.el-header>div {
  display: flex;
  align-items: center;
}

.el-header img {
  width: 50px;
  height: 50px;
  margin-right: 15px;
}

.iconfont {
  margin-right: 10px;
}

.el-menu {
  border: 0;
}

.toggle-button {
  color: #fff;
  text-align: center;
  font-size: 14px;
  letter-spacing: .2em;
  padding: 5px 0px;
  background-color: #4A5064;
  cursor: pointer;
}

.felx_box {
  display: flex;
  height: 100%;
}
</style>
