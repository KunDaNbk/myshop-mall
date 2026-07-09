<template>
    <div>
        <el-breadcrumb separator-class="el-icon-arrow-right">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>员工管理</el-breadcrumb-item>
            <el-breadcrumb-item>员工列表</el-breadcrumb-item>
        </el-breadcrumb>

        <el-card>
            <el-row :gutter="20">
                <el-col :span="10">
                    <!--为搜索框双向数据绑定   v-model="queryInfo.query" -->
                    <el-input placeholder="请输入内容" v-model="queryInfo.query" clearable @clear="getUserList">
                        <el-button slot="append" icon="el-icon-search" @click="getUserList"></el-button>
                    </el-input>
                </el-col>

                <el-col :span="4">
                    <el-button type="primary" @click="addDialogVisible = true">添加用户</el-button>
                </el-col>
            </el-row>

            <el-table :data="userList" border stripe>
                <!-- label来指定标题 姓名对应的值可以通过prop来指定 api文档显示是username -->
                <el-table-column type="index"></el-table-column>
                <el-table-column label="姓名" prop="username"></el-table-column>
                <el-table-column label="邮箱" prop="email"></el-table-column>
                <el-table-column label="电话" prop="mobile"></el-table-column>
                <el-table-column label="角色" prop="role_name"></el-table-column>
                <el-table-column label="状态" prop="mg_state">
                    <template slot-scope="scope">
                        <!-- slot是插槽，slot-scope="scope"语义更加明确，scope.row相当于一行的数据 -->
                        <!-- {{scope.row}} -->
                        <el-switch v-model="scope.row.mg_state" @change="userStateChanged(scope.row)"></el-switch>
                    </template>
                </el-table-column>

                <el-table-column label="操作" width="190px">
                    <template slot-scope="scope">
                        <!-- 修改 -->
                        <el-button type="primary" icon="el-icon-edit" size="mini"
                            @click="showEditDialog(scope.row.id)"></el-button>
                        <!-- 删除按钮 -->
                        <el-button type="danger" icon="el-icon-delete" @click="removeUserById(scope.row.id)"
                            size="mini">
                        </el-button>
                        <!-- 角色分配 -->
                        <!-- el-tooltip文字提示 -->
                        <el-tooltip effect="dark" content="分配角色" placement="top" :enterable="false">
                            <el-button type="warning" icon="el-icon-setting" size="mini" @click="setRole(scope.row)">
                            </el-button>
                        </el-tooltip>
                    </template>
                </el-table-column>
            </el-table>

        </el-card>


        <!-- 添加用户对话框 -->
        <!--visible.sync属性绑定 控制对话框的显示隐藏
            width 控制对话框的宽度 
            :before-close 是一个事件在对话框关闭之前触发的事件-->
        <el-dialog title="添加用户" :visible.sync="addDialogVisible" width="50%" @close="addDialogClosed">
            <!-- 内容主体区域 -->
            <el-form :model="addForm" :rules="addFormRules" ref="addFormRef" label-width="70px">
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="addForm.username"></el-input>
                </el-form-item>
                <el-form-item label="密码" prop="password">
                    <el-input v-model="addForm.password"></el-input>
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                    <el-input v-model="addForm.email"></el-input>
                </el-form-item>
                <el-form-item label="手机号" prop="mobile">
                    <el-input v-model="addForm.mobile"></el-input>
                </el-form-item>
            </el-form>

            <!-- 底部区域 -->
            <span slot="footer" class="dialog-footer">
                <el-button @click="addDialogVisible = false">取 消</el-button>
                <!-- 把原来的@click="addDialogVisible = false"
                <el-button type="primary" @click="addDialogVisible = false">确 定
                </el-button> -->
                <!-- 修改为@click="addUser"-->
                <el-button type="primary" @click="addUser">确 定</el-button>
            </span>
        </el-dialog>



        <!-- 修改用户对话框 -->
        <el-dialog title="修改用户" :visible.sync="editDialogVisible" width="50%" @close="editDialogClosed">
            <!-- 内容主体区域 -->
            <el-form label-width="70px" :model="editForm" :rules="editFormRules" ref="editFormRef">
                <el-form-item label="用户名">
                    <el-input v-model="editForm.username" disabled></el-input>
                </el-form-item>

                <el-form-item label="邮箱">
                    <el-input v-model="editForm.email"></el-input>
                </el-form-item>

                <el-form-item label="手机号">
                    <el-input v-model="editForm.mobile"></el-input>
                </el-form-item>
            </el-form>

            <!-- 底部区域 -->
            <span slot="footer" class="dialog-footer">
                <el-button @click="editDialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="editUserInfo">确 定</el-button>
            </span>
        </el-dialog>

        <el-dialog title="分配角色" :visible.sync="setRoleDialogVisible" width="50%" @close="setRoleDialogClosed">
            <div>
                <p>当前的用户：{{ userInfo.username }}</p>
                <p>当前的角色：{{ userInfo.role_name }}</p>
                <p>
                    分配新角色：
                    <el-select v-model="selectedRoleId" placeholder="请选择">
                        <el-option v-for="item in rolesList" :key="item.id" :label="item.roleName"
                            :value="item.id">
                        </el-option>
                    </el-select>
                </p>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="setRoleDialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="saveRoleInfo">确 定</el-button>
            </span>
        </el-dialog>

        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
            :current-page="queryInfo.pagenum" :page-sizes="[1, 2, 5, 10]" :page-size="queryInfo.pagesize"
            layout="total, sizes, prev, pager, next, jumper" :total="total">
        </el-pagination>
    </div>
</template>

<script>
export default {
    data() {
        var checkEmail = (rule, value, callback) => {
            //验证邮箱的正则表达式
            const regEmail = /^([a-zA-Z0-9_-])+@([a-zA-Z0-9_-])+(\.[a-zA-Z0-9_-])+/
            if (regEmail.test(value)) {
                //合法的邮箱
                return callback()
            }
            callback(new Error('请输入合法的邮箱'))
        }
        var checkMobile = (rule, value, callback) => {
            //验证手机号的正则表达式
            const regMobile = /^(0|86|17951)?(13[0-9]|15[012356789]|17[678]|18[0-9]|14[57])[0-9]{8}$/
            if (regMobile.test(value)) {
                //合法的手机号
                return callback()
            }
            callback(new Error('请输入合法的手机号'))
        }
        return {
            input3: "",
            //获取用户列表的参数对象
            queryInfo: {
                //字符串
                query: '',
                //当前页面值
                pagenum: 1,
                //当前每页显示多少条数据数据
                pagesize: 5
            },
            //保存请求回来的用户列表数据
            userList: [],
            total: 0,
            addDialogVisible: false,  //控制添加用户对话框的显示与隐
            addForm: {
                username: '',
                password: '',
                email: '',
                mobile: ''
            },
            //添加表单的验证规则对象
            addFormRules: {
                username: [
                    { required: true, message: '请输入用户名', trigger: 'blur' },
                    { min: 3, max: 10, message: '长度在 3 到 10 个字符', trigger: 'blur' }
                ],
                password: [
                    { required: true, message: '请输入密码', trigger: 'blur' },
                    { min: 6, max: 15, message: '长度在 6 到 15 个字符', trigger: 'blur' }
                ],
                email: [
                    { required: true, message: '请输入邮箱', trigger: 'blur' },
                    { validator: checkEmail, message: '请输入正确邮箱', trigger: 'blur' }
                ],
                mobile: [
                    { required: true, message: '请输入手机号', trigger: 'blur' },
                    { validator: checkMobile, message: '请输入正确手机号', trigger: 'blur' }
                ]
            },
            editDialogVisible: false,  //控制修改用户的对话框的显示与隐藏
            editForm: {},  //保存修改用户对话框的数据
            editFormRules: {
                email: [
                    { required: true, message: '请输入邮箱', trigger: 'blur' },
                    { validator: checkEmail, message: '请输入正确邮箱', trigger: 'blur' }
                ],
                mobile: [
                    { required: true, message: '请输入手机号', trigger: 'blur' },
                    { validator: checkMobile, message: '请输入正确手机号', trigger: 'blur' }
                ]
            },
            //控制分配角色的对话框显示与隐藏
            setRoleDialogVisible: false,
            //需要被分配角色的用户信息
            userInfo: {},
            //所有角色的数据列表
            rolesList: [],
            //当前选中的角色的id
            selectedRoleId: ''
        }
    },
    //生命周期函数
    created() {
        //发起首屏数据请求  调用this.getUserList()函数
        this.getUserList()
    },
    //methods 定义当前组件的一些事件处理函数
    methods: {
        async getUserList() {
            //发送请求获取用户列表数据
            const { data: res } = await this.$http.get('users', {
                // 这次请求还需要请求一些相关的参数 get参数是用params指定，把这些参数定义到data私有数据里面
                params: this.queryInfo
            })
            //如果返回状态为异常状态则报错并返回
            if (res.meta.status !== 200)
                return this.$message.error('获取用户列表失败')
            //如果返回状态正常，将请求的数据保存在data中
            this.userList = res.data.users;
            this.total = res.data.total;
            console.log(res);
        },
        async userStateChanged(row) {
            //发送请求进行状态修改
            const { data: res } = await this.$http.put(
                `users/${row.id}/state/${row.mg_state}`
            )
            //如果返回状态为异常状态则报错并返回
            if (res.meta.status !== 200) {
                row.mg_state = !row.mg_state
                return this.$message.error('修改状态失败')
            }
            this.$message.success('更新状态成功')
        },
        handleSizeChange(newSize) {
            //pagesize改变时触发，当pagesize发生改变的时候，我们应该
            //以最新的pagesize来请求数据并展示数据
            // console.log(newSize)
            this.queryInfo.pagesize = newSize;
            //重新按照pagesize发送请求，请求最新的数据
            this.getUserList();
        },
        handleCurrentChange(current) {
            //页码发生改变时触发当current发生改变的时候，我们应该
            //以最新的current页码来请求数据并展示数据
            //   console.log(current)
            this.queryInfo.pagenum = current;
            //重新按照pagenum发送请求，请求最新的数据
            this.getUserList();
        },
        addDialogClosed() {
            //对话框关闭之后，重置表达
            this.$refs.addFormRef.resetFields();
        },
        addUser() {
            //点击确定按钮，添加新用户
            //调用validate进行表单验证
            this.$refs.addFormRef.validate(async valid => {
                if (!valid) return this.$message.error("请填写完整用户信息");
                //发送请求完成添加用户的操作
                const { data: res } = await this.$http.post("users", this.addForm)
                //判断如果添加失败，就做提示
                if (res.meta.status !== 201)
                    return this.$message.error('添加用户失败')
                //添加成功的提示
                this.$message.success("添加用户成功")
                //关闭对话框
                this.addDialogVisible = false
                //重新请求最新的数据
                this.getUserList()
            })
        },
        //发送请求获取用户列表数据
        async showEditDialog(id) {
            const { data: res } = await this.$http.get("users/" + id)
            if (res.meta.status !== 200) {
                return this.$message.error('查询用户信息失败')
            }
            this.editForm = res.data
            this.editDialogVisible = true
        },
        editDialogClosed() {
            //对话框关闭之后，重置表达
            this.$refs.editFormRef.resetFields()
        },
        editUserInfo() {
            this.$refs.editFormRef.validate(async valid => {
                if (!valid) return
                //发起请求完成用户信息的修改
                const { data: res } = await this.$http.put('users/' + this.editForm.id, {
                    email: this.editForm.email,
                    mobile: this.editForm.mobile
                })
                if (res.meta.status !== 200) {
                    return this.$message.error('更新用户信息失败')
                }
                this.editDialogVisible = false
                this.getUserList()
                this.$message.success('更新用户信息成功')
            })
        },
        async removeUserById(id) {
            //弹出确定取消框，是否删除用户
            const confirmResult =
                await this.$confirm('请问是否要永久删除该用户', '删除提示', {
                    confirmButtonText: '确认删除',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).catch(err => { // 用catch捕获错误    
                    return err
                })
            //简写:.catch(err=>err)
            //如果用户点击确认，则confirmResult 为'confirm'
            //如果用户点击取消, 则confirmResult获取的就是catch的错误消息'cancel'
            if (confirmResult != "confirm") {
                return this.$message.info("已经取消删除")
            }
            //发送请求根据id完成删除操作
            const { data: res } = await this.$http.delete('users/' + id)
            //判断如果删除失败，就做提示
            if (res.meta.status !== 200) return this.$message.error('删除用户失败')
            //修改成功的提示
            this.$message.success('删除用户成功')
            //重新请求最新的数据
            this.getUserList()
        },
        // 展示分配角色的对话框
        async setRole(userInfo) {
            this.setRoleDialogVisible = true
            //在展示对话框之前，获取当前用户的信息
            const { data: res } = await this.$http.get('roles')
            if (res.meta.status !== 200) {
                return this.$message.error('获取角色列表失败!')
            }
            // 获取保存角色列表数据
            this.rolesList = res.data
            //展示对话框
            this.userInfo = userInfo
        },
         // 监听分配角色对话框的关闭事件
        setRoleDialogClosed() {
            this.selectedRoleId = ''
            this.userInfo = {}
        },
        //点击确定按钮，分配角色
        async saveRoleInfo() {
            // 判断是否选择角色
            if (!this.selectedRoleId) {
                return this.$message.error('请选择要分配的角色')
            }
            // 发起请求完成角色分配
            const { data: res } = await this.$http.put(`users/${this.userInfo.id}/role`, {
                rid: this.selectedRoleId
            })
            // 判断是否更新成功
            if (res.meta.status !== 200) {
                return this.$message.error('更新角色失败！')
            }
            this.$message.success('更新角色成功！')
            this.getUserList()
            // 关闭对话框
            this.setRoleDialogVisible = false
        }
    }
}
</script>

<style scoped>

</style>