<template>
    <div>
        <!-- 面包屑导航区域 -->
        <el-breadcrumb separator-class="el-icon-arrow-right">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>蛋糕管理</el-breadcrumb-item>
            <el-breadcrumb-item>蛋糕分类</el-breadcrumb-item>
        </el-breadcrumb>

        <!-- 卡片视图区域 -->
        <el-card>
            <!-- 添加分类按钮 -->
            <el-row>
                <el-col>
                    <el-button type="primary" @click="showAddCateDialog">添加分类</el-button>
                </el-col>
            </el-row>

            <!-- 蛋糕分类表格 -->
            <tree-table :data="cateList" :columns="columns" class="tableTable" :selection-type="false"
                :expand-type="false" show-index index-text="#" border :show-row-hover="false">

                <!-- 是否有效区域， 设置对应的模板列： slot="isok"(与columns中设置的template一致) -->
                <template slot="isok" slot-scope="scope">
                    <i class="el-icon-success" v-if="scope.row.cat_deleted === false" style="color:lightgreen"></i>
                    <i class="el-icon-error" v-else style="color:red"></i>
                </template>
                <!-- 排序 -->
                <template slot="order" slot-scope="scope">
                    <el-tag size="mini" v-if="scope.row.cat_level === 0">一级</el-tag>
                    <el-tag size="mini" type="success" v-else-if="scope.row.cat_level === 1">二级</el-tag>
                    <el-tag size="mini" type="warning" v-else>三级</el-tag>
                </template>

                <!-- 操作 -->
                <template slot="opt" slot-scope="scope">
                    <el-button size="mini" type="primary" icon="el-icon-edit" @click="showEditCateDialog(scope.row.cat_id)">编辑</el-button>
                    <el-button size="mini" type="danger" icon="el-icon-delete" @click="deleteCate(scope.row.cat_id)">删除</el-button>
                </template>

            </tree-table>

            <!-- 分页区域 -->       
            <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="queryInfo.pagenum"
                :page-sizes="[3, 5, 10, 15]"
                :page-size="queryInfo.pagesize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total">
            </el-pagination>

        </el-card>

        <!-- 添加分类对话框 -->
        <el-dialog title="添加分类" :visible.sync="addCateDialogVisible" width="50%" @close="addCateDialogClosed" >
            <el-form :model="addCateForm" :rules="addCateFormRules" ref="addCateFormRef" label-width="100px">
                <el-form-item label="分类名称" prop="cat_name">
                    <el-input v-model="addCateForm.cat_name"></el-input>
                </el-form-item>
                <el-form-item label="父级分类">
                    <!-- options 用来指定数据源 -->
                    <!-- props 用来指定配置对象 -->
                    <el-cascader
                        expand-trigger="hover"
                        :options="parentCateList"
                        :props="cascaderProps"
                         v-model="selectedKeys"
                        @change="parentCateChanged"
                        clearable
                        :change-on-select="true"
                        popper-class="removeRadio"
                        >
                    </el-cascader>
                </el-form-item>
            </el-form>
            
            <span slot="footer" class="dialog-footer">
                <el-button @click="addCateDialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="addCate">确 定</el-button>
            </span>
        </el-dialog>

        <!-- 编辑分类对话框 -->
        <el-dialog title="编辑分类" :visible.sync="editCateDialogVisible" width="50%" @close="editCateDialogClosed" >
            <!-- 添加分类表单 -->
            <el-form :model="editCateForm" :rules="editCateFormRules" ref="editCateFormRef" label-width="100px">
                <el-form-item label="分类名称" prop="cat_name">
                    <el-input v-model="editCateForm.cat_name"></el-input>
                </el-form-item>
            </el-form>

            <span slot="footer" class="dialog-footer">
                <el-button @click="editCateDialogVisible = false">取 消</el-button>
                <el-button type="primary" @click="editCate">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
export default {
    data() {
        return {
            // 查询参数对象
            queryInfo: {
                type: 3,
                pagenum: 1,
                pagesize: 5
            },
            // 蛋糕分类数据列表
            cateList: [],
            // 总数据条数
            total: 0,
            columns: [
                { label: '分类名称', prop: 'cat_name' },
                //type:'template'(将该列设置为模板列)，template:'isok'(设置该列模板的名称为isok)
                { label: '是否有效', prop: '', type: 'template', template: 'isok' },
                { label: '排序', prop: '', type: 'template', template: 'order' },
                { label: '操作', prop: '', type: 'template', template: 'opt' }
            ],
            // 添加分类对话框的显示与隐藏
            addCateDialogVisible: false,
            // 添加分类的表单数据对象
            addCateForm: {
                cat_name: '',
                cat_pid: 0,
                cat_level: 0
            },
            // 添加分类表单的验证规则对象
            addCateFormRules: {
                cat_name: [
                    { required: true, message: '请输入分类名称', trigger: 'blur' }
                ]
            },
            // 父级分类的列表
            parentCateList: [],
            // 指定级联选择器的配置对象
            cascaderProps: {
                value: 'cat_id',
                label: 'cat_name',
                children: 'children'
            },
            // 选中的父级分类的id数组
            selectedKeys: [],
            editCateForm: {},
            // 编辑分类对话框的显示与隐藏
            editCateDialogVisible: false,
            // 编辑分类表单的验证规则对象
            editCateFormRules:{
                cat_name:[
                    { required: true, message: '请输入分类名称', trigger: 'blur' }
                ]
            }
        }
    },
    created() {
        this.getCateList()
    },
    methods: {
        // 点击按钮，添加新的分类
        // 获取蛋糕分类数据
        async getCateList() {
            const { data: res } = await this.$http.get('categories', { params: this.queryInfo })
            if (res.meta.status !== 200) {
                return this.$message.error('获取蛋糕分类失败')
            }
            // 把蛋糕列表的数据，赋值给cateList
            this.cateList = res.data.result
            // 为总数据条数赋值
            this.total = res.data.total
        },
        // 监听pagesize改变的事件
        handleSizeChange(newSize) {
            this.queryInfo.pagesize = newSize
            this.getCateList()
        },
        // 监听pagenum改变的事件
        handleCurrentChange(newPage) {
            this.queryInfo.pagenum = newPage
            this.getCateList()
        },
        showAddCateDialog() {
            // 先获取父级分类的数据列表
            this.getParentCateList()
            // 再展示出对话框
            this.addCateDialogVisible = true
        },
        // 获取父级分类的数据列表
        async getParentCateList() {
            const { data: res } = await this.$http.get('categories', { params: { type: 2 } })
            if (res.meta.status !== 200) {
                return this.$message.error('获取父级分类数据失败')
            }
            this.parentCateList = res.data
        },
        // 选择项发生变化触发这个函数
        parentCateChanged() {
            console.log(this.selectedKeys)
            // 如果selectedKeys数组中的length大于0，证明选中了父级分类,反之就说明没有选中任何父级分类
            if (this.selectedKeys.length > 0) {
                // 父级分类的id
                this.addCateForm.cat_pid = this.selectedKeys[this.selectedKeys.length - 1]
                // 为当前分类的等级赋值
                this.addCateForm.cat_level = this.selectedKeys.length
            } else {
                // 父级分类的id
                this.addCateForm.cat_pid = 0
                // 为当前分类的等级赋值
                this.addCateForm.cat_level = 0
            }
        },
        // 监听添加分类对话框的关闭事件
        addCateDialogClosed() {
            this.$refs.addCateFormRef.resetFields()
            this.selectedKeys = []
            this.addCateForm.cat_pid = 0
            this.addCateForm.cat_level = 0
        },
        // 点击按钮，添加分类
        addCate() {
            this.$refs.addCateFormRef.validate(async valid => {
                if (!valid) return this.$message.error('请填写完整表单')
                const { data: res } = await this.$http.post('categories', this.addCateForm)
                if (res.meta.status !== 201) {
                    return this.$message.error('添加分类失败')
                }
                this.$message.success('添加分类成功')
                this.getCateList()
                this.addCateDialogVisible = false
            })
        },
        // 删除分类
        async deleteCate(id) {
            // 弹出确定取消框，是否删除分类
            const confirmResult = await this.$confirm('此操作将永久删除该分类, 是否继续?',
             '删除提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
                // 用catch捕获错误
            }).catch(err => err)
            if (confirmResult !== 'confirm') {
                return this.$message.info('已取消删除')
            }
            const { data: res } = await this.$http.delete(`categories/${id}`)
            if (res.meta.status !== 200) {
                return this.$message.error('删除分类失败')
            }
            this.$message.success('删除分类成功')
            this.getCateList()
        },
        // 编辑分类
        showEditCateDialog(id) {
            // 展示编辑分类的对话框
            this.editCateDialogVisible = true
            this.$http.get(`categories/${id}`).then(res => {
                if (res.data.meta.status !== 200) {
                    return this.$message.error('获取分类信息失败')
                }
                this.editCateForm = res.data.data
                console.log(this.editCateForm);
                
            })
        },
        // 关闭编辑角色的对话框
        editCateDialogClosed() {
            // 关闭后，重置表单
            this.$refs.editCateFormRef.resetFields()
        },
        async editCate() {
            this.$refs.editCateFormRef.validate(async valid => {
                if (!valid) return this.$message.error('请填写完整表单')
                // 发起修改分类信息的数据请求
                const { data: res } = await this.$http.put(`categories/${this.editCateForm.cat_id}`, this.editCateForm)
                if (res.meta.status !== 200) {
                    return this.$message.error('修改分类失败')
                }
                // 提示修改成功
                this.$message.success('修改分类成功')
                // 刷新数据列表
                this.getCateList()
                // 关闭对话框
                this.editCateDialogVisible = false
            })
        }
    }
}
</script>

<style scoped>
.tableTable {
    margin-top: 15px;
}
.removeRadio .el-radio__inner {
    border-radius: 0;
    border: 0;
    width: 170px;
    height: 34px;
    background-color: transparent;
    cursor: pointer;
    box-sizing: border-box;
    position: absolute;
    top: -18px;
    left: -19px;
  }
  .removeRadio .el-radio__input.is-checked .el-radio__inner {
    background: transparent;
  } 
  
  设置级联选择器的宽度 
  .el-cascader{
    width: 100%;
  }
</style>