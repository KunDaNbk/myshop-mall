<template>
    <div>
        <!-- 面包屑导航区域 -->
        <el-breadcrumb separator-class="el-icon-arrow-right">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>权限管理</el-breadcrumb-item>
            <el-breadcrumb-item>角色列表</el-breadcrumb-item>
        </el-breadcrumb>

        <!-- 卡片视图区域 -->
        <el-card>
            <!-- 添加角色按钮 -->
            <el-row>
                <el-col>
                    <el-button type="primary" @click="addDialogVisible = true">添加角色</el-button>
                </el-col>
            </el-row>

            <!-- 角色列表区域 -->
            <el-table :data="roleList" border stripe>

                <!-- 展开列 -->
                <el-table-column type="expand">
                    <template slot-scope="scope">
                        <!-- 一级权限 -->
                        <el-row :class="['bdbottom', index === 0 ? 'bdtop' : '', 'vcenter', 'rows']"
                            v-for="(item1, index) in scope.row.children" :key="item1.id">
                            <el-col :span="5">
                                <el-tag closable @close="removeRightById(scope.row, item1.id)">
                                    {{ item1.authName }}</el-tag>
                                <i class="el-icon-caret-right"></i>
                            </el-col>
                            <!-- 二级权限 -->
                            <el-col :span="19">
                                <el-row :class="[i2 === 0 ? '' : 'bdtop', 'vcenter']"
                                    v-for="(item2, i2) in item1.children" :key="item2.id">
                                    <el-col :span="6">
                                        <el-tag type="success" closable @close="removeRightById(scope.row, item2.id)">
                                            {{
                                            item2.authName }}</el-tag>
                                        <i class="el-icon-caret-right"></i>
                                    </el-col>
                                    <el-col :span="18">
                                        <!-- 三级权限 -->
                                        <el-tag type="warning" v-for="(item3) in item2.children" :key="item3.id"
                                            closable @close="removeRightById(scope.row, item3.id)">
                                            {{ item3.authName }}
                                        </el-tag>
                                    </el-col>
                                </el-row>
                            </el-col>
                        </el-row>
                        <!-- <pre>
                            {{scope.row}}
                        </pre> -->
                    </template>
                </el-table-column>
                <el-table-column type="index"></el-table-column>
                <el-table-column label="角色名称" prop="roleName"></el-table-column>
                <el-table-column label="角色描述" prop="roleDesc"></el-table-column>
                <el-table-column label="操作" width="300px">
                    <template slot-scope="scope">
                        <el-button type="primary" icon="el-icon-edit" size="mini"
                            @click="showEditDialog(scope.row.id)">编辑</el-button>
                        <el-button type="danger" icon="el-icon-delete" size="mini"
                            @click="removeRoleById(scope.row.id)">删除</el-button>
                        <el-button size="mini" type="warning" icon="el-icon-setting"
                            @click="showSetRightDialog(scope.row)">分配权限</el-button>
                    </template>
                </el-table-column>

            </el-table>
        </el-card>

        <!-- 分配权限对话框 -->
        <el-dialog title="分配权限" :visible.sync="setRightDialogVisible" width="50%" @close="setRightDialogClosed">
            <el-tree :data="rightsList" :props="treeProps" show-checkbox node-key="id" :default-expand-all="true"
                :default-checked-keys="defKeys" ref="treeRef"></el-tree>
            <!-- <pre>
                {{ rightsList }}
            </pre> -->
            <span slot="footer" class="dialog-footer">
                <el-button @click="setRightDialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="allotRights">确 定</el-button>
            </span>
        </el-dialog>

        <!-- 添加角色对话框 -->
        <el-dialog title="添加角色" :visible.sync="addDialogVisible" width="50%" @close="addDialogClosed">
            <el-form :model="addRoleForm" :rules="addFormRules" ref="addFormRef" label-width="80px">
                <el-form-item label="角色名称" prop="roleName">
                    <el-input v-model="addRoleForm.roleName"></el-input>
                </el-form-item>
                <el-form-item label="角色描述" prop="roleDesc">
                    <el-input v-model="addRoleForm.roleDesc"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="addDialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="addRole">确 定</el-button>
            </span>
        </el-dialog>

        <!-- 编辑角色对话框 -->
        <el-dialog title="编辑角色" :visible.sync="editDialogVisible" width="50%" @close="editDialogClosed">
            <el-form :model="editRoleForm" :rules="editFormRules" ref="editFormRef" label-width="80px">
                <el-form-item label="角色名称" prop="roleName">
                    <el-input v-model="editRoleForm.roleName"></el-input>
                </el-form-item>
                <el-form-item label="角色描述" prop="roleDesc">
                    <el-input v-model="editRoleForm.roleDesc"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="editDialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="editRole">确 定</el-button>
            </span>
        </el-dialog>

    </div>
</template>

<script>
export default {
    data() {
        return {
            //角色列表数据
            roleList: [],
            // 分配权限对话框是否可见
            setRightDialogVisible: false,
            // 所有权限列表
            rightsList: [],
            // 树形控件的属性绑定对象
            treeProps: {
                children: 'children',
                label: 'authName'
            },
            // 默认选中的节点id值数组
            defKeys: [],
            // 当前即将分配权限的角色id
            roleId: '',
            //添加角色对话框是否可见
            addDialogVisible: false,
            //添加角色对象的表单数据
            addRoleForm: {
                roleName: '',
                roleDesc: ''
            },
            //添加角色表单验证
            addFormRules: {
                roleName: [
                    {
                        required: true, message: '请输入角色名', trigger: 'blur'
                    }
                ],
                roleDesc: [
                    {
                        required: true, message: '请输入描述信息', trigger: 'blur'
                    }
                ],
            },
            //编辑角色对话框是否可见
            editDialogVisible: false,
            //添加角色对象的表单数据
            editRoleForm: {
                roleId: 0,
                roleName: '',
                roleDesc: ''
            },
            //添加角色表单验证
            editFormRules: {
                roleName: [
                    {
                        required: true, message: '请输入角色名', trigger: 'blur'
                    }
                ],
                roleDesc: [
                    {
                        required: true, message: '请输入描述信息', trigger: 'blur'
                    }
                ],
            }
        }
    },
    created() {
        this.getRoleList()
    },
    methods: {
        // 获取角色列表
        async getRoleList() {
            // 发送请求获取角色列表
            const { data: res } = await this.$http.get('roles')
            // 如果返回状态码不是200，则提示错误信息
            if (res.meta.status !== 200) {
                return this.$message.error('获取角色列表失败')
            }
            // 将返回的数据赋值给roleList
            this.roleList = res.data
        },
        // 根据id删除权限
        async removeRightById(role, rightId) {
            // 弹出确认框，询问是否删除
            const confirmResult = await this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
                confirmButtonText: '确定删除',
                cancelButtonText: '取消',
                type: 'warning'
            }).catch(err => err)
            // 如果用户点击了取消，则提示用户已取消删除
            if (confirmResult != 'confirm') {
                return this.$message.info('已取消删除')
            }
            // 发送请求删除权限
            const { data: res } = await this.$http.delete(`roles/${role.id}/rights/${rightId}`)
            // 如果返回状态码不是200，则提示错误信息
            if (res.meta.status !== 200) {
                return this.$message.error('删除权限失败')
            }
            // 提示用户删除权限成功
            this.$message.success('删除权限成功')
            // 将返回的数据赋值给role.children
            role.children = res.data
        },
        // 显示分配权限对话框
        async showSetRightDialog(role) {

            // 将角色id赋值给roleId
            this.roleId = role.id
            // 显示分配权限对话框
            this.setRightDialogVisible = true
            // 发送请求获取权限列表
            const { data: res } = await this.$http.get('rights/tree')
            // 如果返回状态码不是200，则提示错误信息
            if (res.meta.status !== 200) {
                return this.$message.error('获取权限列表失败')
            }
            // 将返回的数据赋值给rightsList
            this.rightsList = res.data
            // 调用getLeafKeys方法，获取所有叶子节点的id
            this.getLeafKeys(role, this.defKeys)
        },
        // 获取所有叶子节点的id
        getLeafKeys(node, arr) {
            // 如果节点没有子节点，则将节点的id添加到arr中
            if (!node.children) {
                return arr.push(node.id)
            }
            // 遍历子节点，递归调用getLeafKeys方法
            node.children.forEach(item => {
                this.getLeafKeys(item, arr)
            })
        },
        // 关闭分配权限对话框
        setRightDialogClosed() {
            // 将defKeys置空
            this.defKeys = []
        },
        // 分配权限
        async allotRights() {
            // 获取所有选中的节点和半选中的节点
            const keys = [
                ...this.$refs.treeRef.getCheckedKeys(),
                ...this.$refs.treeRef.getHalfCheckedKeys()
            ]
            // 将所有选中的节点和半选中的节点拼接成字符串
            const idStr = keys.join(',')
            // 发送请求分配权限
            const { data: res } = 
            await this.$http.post(`roles/${this.roleId}/rights`, { rids: idStr })
            // 如果返回状态码不是200，则提示错误信息
            if (res.meta.status !== 200) {
                return this.$message.error('分配权限失败')
            }
            // 提示用户分配权限成功
            this.$message.success('分配权限成功')
            // 重新获取角色列表
            this.getRoleList()
            // 关闭分配权限对话框
            this.setRightDialogVisible = false
        },
        // 关闭添加角色对话框
        addDialogClosed() {
            // 重置表单
            this.$refs.addFormRef.resetFields()
        },
        // 添加角色
        addRole() {
            // 验证表单
            this.$refs.addFormRef.validate(async valid => {
                // 如果验证不通过，则提示错误信息
                if (!valid) return this.$message.error('请填写完整信息')
                // 发送请求添加角色
                const { data: res } = await this.$http.post('roles', this.addRoleForm)
                // 如果返回状态码不是201，则提示错误信息
                if (res.meta.status !== 201) {
                    return this.$message.error('添加角色失败')
                }
                // 提示用户添加角色成功
                this.$message.success('添加角色成功')
                // 关闭添加角色对话框
                this.addDialogVisible = false
                // 重新获取角色列表
                this.getRoleList()
            })
        },
        // 显示编辑角色对话框
        async showEditDialog(id) {
            // 发送请求获取角色信息
            const { data: res } = await this.$http.get('roles/' + id)
            // 如果返回状态码不是200，则提示错误信息
            if (res.meta.status !== 200) {
                return this.$message.error('查询角色信息失败')
            }
            // 将返回的数据赋值给editRoleForm
            this.editRoleForm = res.data
            // 显示编辑角色对话框
            this.editDialogVisible = true
        },
        // 关闭编辑角色对话框
        editDialogClosed() {
            // 重置表单
            this.$refs.editFormRef.resetFields()
        },
        // 编辑角色
        editRole(){
            // 验证表单
            this.$refs.editFormRef.validate(async valid => {
                // 如果验证不通过，则提示错误信息
                if (!valid) return this.$message.error('请填写角色完整信息')
                // 发送请求编辑角色
                const { data: res } = await this.$http.put('roles/' + this.editRoleForm.roleId, {
                    roleName: this.editRoleForm.roleName,
                    roleDesc: this.editRoleForm.roleDesc
                })
                // 如果返回状态码不是200，则提示错误信息
                if (res.meta.status !== 200) {
                    return this.$message.error('编辑角色信息失败')
                }
                // 提示用户编辑角色成功
                this.$message.success('编辑角色信息成功')
                // 关闭编辑角色对话框
                this.editDialogVisible = false
                this.getRoleList()
                
            })
        },
        // 根据id删除角色
        async removeRoleById(id) {
            const confirmResult = await this.$confirm('此操作将永久删除该角色, 是否继续?', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
                // 用catch捕捉错误
            }).catch(err => err)
            if (confirmResult !== 'confirm') {
                return this.$message.info('已取消删除')
            }
             // 发送请求根据id删除角色
            const { data: res } = await this.$http.delete('roles/' + id)
            // 判断返回状态，如果返回状态不是200，则提示用户删除角色失败
            if (res.meta.status !== 200) {
                return this.$message.error('删除角色失败')
            }
            // 提示用户删除角色成功
            this.$message.success('删除角色成功')
            // 重新获取角色列表
            this.getRoleList()
        }

    }
}
</script>

<style scoped>
.el-tag {
    margin: 7px;
}

.bdtop {
    border-top: 1px solid #eee;
}

.bdbottom {
    border-bottom: 1px solid #eee;
}

.rows {
    width: 90%;
    margin: 0 auto;
}

.vcenter {
    display: flex;
    align-items: center;
}
</style>