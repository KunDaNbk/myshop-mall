<template>
    <div>
        <!-- 面包屑导航 -->
        <el-breadcrumb separator-class="el-icon-arrow-right">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>权限管理</el-breadcrumb-item>
            <el-breadcrumb-item>权限列表</el-breadcrumb-item>
        </el-breadcrumb>

        <!-- 卡片视图 -->
        <el-card>
            <!-- 表格 -->
            <el-table :data="rightsList" stripe>
                <!-- 索引列 -->
                <el-table-column type="index"></el-table-column>
                <!-- 权限名称列 -->
                <el-table-column label="权限名称" prop="authName"></el-table-column>
                <!-- 路径列 -->
                <el-table-column label="路径" prop="path"></el-table-column>
                <!-- 权限等级列 -->
                <el-table-column label="权限等级" prop="level">
                    <template slot-scope="scope">
                        <!-- 根据权限等级显示不同的标签 -->
                        <el-tag v-if="scope.row.level === '0'">一级</el-tag>
                        <el-tag v-if="scope.row.level === '1'" type="success">二级</el-tag>
                        <el-tag v-if="scope.row.level === '2'" type="warning">三级</el-tag>
                    </template>
                </el-table-column>

            </el-table>
        </el-card>
    </div>
</template>

<script>
export default {
    data() {
        return {
            // 权限列表
            rightsList: []
        }
    },
    created() {
        // 获取权限列表
        this.getRightsList()
    },
    methods: {
        // 获取权限列表
        async getRightsList() {
            const { data: res } = await this.$http.get('rights/list')
            // 如果返回状态为异常状态则报错并返回
            if (res.meta.status !== 200) return this.$message.error('获取权限列表失败')
            // 如果返回状态正常，将请求的数据保存在data中
            this.rightsList = res.data
        }
    }
}
</script>

<style scoped>

</style>