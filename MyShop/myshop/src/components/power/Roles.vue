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
            roleList: [],
            setRightDialogVisible: false,
            rightsList: [],
            treeProps: {
                children: 'children',
                label: 'authName'
            },
            defKeys: [],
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
    }, methods: {
        async getRoleList() {
            const { data: res } = await this.$http.get('roles')
            if (res.meta.status !== 200) {
                return this.$message.error('获取角色列表失败')
            }
            this.roleList = res.data
        },
        async removeRightById(role, rightId) {
            const confirmResult = await this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
                confirmButtonText: '确定删除',
                cancelButtonText: '取消',
                type: 'warning'
            }).catch(err => err)
            if (confirmResult != 'confirm') {
                return this.$message.info('已取消删除')
            }
            const { data: res } = await this.$http.delete(`roles/${role.id}/rights/${rightId}`)
            if (res.meta.status !== 200) {
                return this.$message.error('删除权限失败')
            }
            this.$message.success('删除权限成功')
            role.children = res.data
        },
        async showSetRightDialog(role) {

            this.roleId = role.id
            this.setRightDialogVisible = true
            const { data: res } = await this.$http.get('rights/tree')
            if (res.meta.status !== 200) {
                return this.$message.error('获取权限列表失败')
            }
            this.rightsList = res.data
            this.getLeafKeys(role, this.defKeys)
        },
        getLeafKeys(node, arr) {
            if (!node.children) {
                return arr.push(node.id)
            }
            node.children.forEach(item => {
                this.getLeafKeys(item, arr)
            })
        },
        setRightDialogClosed() {
            this.defKeys = []
        },
        async allotRights() {
            const keys = [
                ...this.$refs.treeRef.getCheckedKeys(),
                ...this.$refs.treeRef.getHalfCheckedKeys()
            ]
            const idStr = keys.join(',')
            const { data: res } = 
            await this.$http.post(`roles/${this.roleId}/rights`, { rids: idStr })
            if (res.meta.status !== 200) {
                return this.$message.error('分配权限失败')
            }
            this.$message.success('分配权限成功')
            this.getRoleList()
            this.setRightDialogVisible = false
        },
        addDialogClosed() {
            this.$refs.addFormRef.resetFields()
        },
        addRole() {
            this.$refs.addFormRef.validate(async valid => {
                if (!valid) return this.$message.error('请填写完整信息')
                const { data: res } = await this.$http.post('roles', this.addRoleForm)
                if (res.meta.status !== 201) {
                    return this.$message.error('添加角色失败')
                }
                this.$message.success('添加角色成功')
                this.addDialogVisible = false
                this.getRoleList()
            })
        },
        async showEditDialog(id) {
            const { data: res } = await this.$http.get('roles/' + id)
            if (res.meta.status !== 200) {
                return this.$message.error('查询角色信息失败')
            }
            this.editRoleForm = res.data
            this.editDialogVisible = true
        },
        editDialogClosed() {
            this.$refs.editFormRef.resetFields()
        },
        editRole(){
            this.$refs.editFormRef.validate(async valid => {
                if (!valid) return this.$message.error('请填写角色完整信息')
                const { data: res } = await this.$http.put('roles/' + this.editRoleForm.roleId, {
                    roleName: this.editRoleForm.roleName,
                    roleDesc: this.editRoleForm.roleDesc
                })
                if (res.meta.status !== 200) {
                    return this.$message.error('编辑角色信息失败')
                }
                this.$message.success('编辑角色信息成功')
                this.editDialogVisible = false
                this.getRoleList()
                
            })
        },
        async removeRoleById(id) {
            const confirmResult = await this.$confirm('此操作将永久删除该角色, 是否继续?', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).catch(err => err)
            if (confirmResult !== 'confirm') {
                return this.$message.info('已取消删除')
            }
            const { data: res } = await this.$http.delete('roles/' + id)
            if (res.meta.status !== 200) {
                return this.$message.error('删除角色失败')
            }
            this.$message.success('删除角色成功')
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