<template><!-- 组件标签代码 -->
    <div class="login-container">
        <div class="bg-box">
            <img src="../assets/bg4.png" />
        </div>
        <!-- 右侧登录功能 -->
        <div class="login-box">
            <div class="avatar-box">
                <img src="../assets/user.png" />
            </div>
            <h3 class="title">蛋糕甜品店管理系统</h3>

            <el-form class="login-form" :model="LoginForm" ref="LoginFormRef" :rules="loginRules">
                <!-- 用户名 -->
                <el-form-item prop="username">
                    <el-input v-model="LoginForm.username" prefix-icon="el-icon-user"></el-input>
                </el-form-item>
                <!-- 密码 -->
                <el-form-item prop="password">
                    <el-input v-model="LoginForm.password" prefix-icon="el-icon-lock" type="password"></el-input>
                </el-form-item>
                <!-- 按钮区域 -->
                <el-form-item class="btns">
                    <el-button type="primary" @click="login">登录</el-button>
                    <el-button type="info" @click="reset">重置</el-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>


// vue代码
<script>
export default {
    name: "Login.vue",
    data() {
        return {
            //这是登录表单的数据绑定对象
            LoginForm: {
                username: '',
                password: ''
            },
            // 这是表单的验证规则对象
            loginRules: {
                // 验证用户名是否合法：
                username: [
                    { required: true, message: '请输入用户名', trigger: 'blur' },
                    { min: 3, max: 10, message: '长度在 3 到 10 个字符', trigger: 'blur' }
                ],
                // 验证密码是否合法：
                password: [
                    { required: true, message: '请输入密码', trigger: 'blur' },
                    { min: 6, max: 15, message: '长度在 6 到 15 个字符', trigger: 'blur' }
                ],
            }
        }
    }, methods: {
        reset() {
            // 重置表单
            this.$refs.LoginFormRef.resetFields()
        },
        login() {
            // 验证表单
            this.$refs.LoginFormRef.validate(async (valid) => {
                // 如果验证不通过，则返回false
                if (!valid) return false
                // 发送登录请求
                const { data: res } = await this.$http.post('login', this.LoginForm);
                // 如果登录失败，则返回错误信息
                if (res.meta.status !== 200){
                    return this.$message.error('登录失败！')
                } 
                // 如果登录成功，则将token保存到sessionStorage中，并跳转到首页
                if (res.meta.status == 200){
                    console.log(res.data.token);
                    
                    window.sessionStorage.setItem('token', res.data.token)
                    this.$message.success('登录成功！')
                    this.$router.push('/home')
                } 

                
            });
        }
    }
}
</script>

// 样式
<style scoped>
.login-container {
    background: #93defe;
    height: 100%;
}

.bg-box {
    position: fixed;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
}

/* 右侧 */
.login-box {
    width: 400px;
    height: 350px;
    background-color: #ffffff8c;
    border-radius: 6px;
    position: relative;
    left: 60%;
    top: 50%;
    transform: translateY(-50%);
}

.login-box .avatar-box {
    width: 120px;
    height: 120px;
    border: 5px solid #93defe;
    background-color: #fff;
    border-radius: 100%;
    text-align: center;
    line-height: 110px;
    position: absolute;
    top: -60px;
    right: 140px;
    ;
}

.title {
    position: absolute;
    top: 100px;
    left: 50%;
    transform: translate(-50%);
    font-size: 18px;
    color: #444;
}

.avatar-box img {
    margin-top: 20px;
}

.login-box .login-form {
    position: absolute;
    top: 45%;
    left: 50%;
    transform: translate(-50%);
    width: 80%;
}

.btns {
    display: flex;
    justify-content: flex-end;
}
</style>