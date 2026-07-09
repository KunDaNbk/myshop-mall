<template>
  <div class="chart-container">
    <div class="chart-left">
      <div ref="pieChart" style="width: 500px; height: 400px;"></div>
    </div>
    <div class="chart-right">
      <div ref="lineChart" style="width: 500px; height: 400px;"></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  data() {
    return {
      pieChartOptions: {
        legend: {
          data: []
        },
        series: [
          {
            type: 'pie',
            data: []
          }
        ]
      },
      lineChartOptions: {
        xAxis: {
          type: 'category',  // x轴使用类别类型
          data: []
        },
        yAxis: {
          type: 'value',  // 明确设置y轴为数值类型
        },
        series: [
          {
            type: 'line',
            data: [],
            smooth: true  // 平滑折线
          }
        ]
      }
    };
  },
  async mounted() {
    try {
      // 初始化ECharts实例
      const pieChart = echarts.init(this.$refs.pieChart);
      const lineChart = echarts.init(this.$refs.lineChart);

      // 获取数据
      const { data: res } = await this.$http.get('reports/type/1');
      console.log('Data:', JSON.stringify(res.data, null, 2));

      if (res && res.meta && res.meta.status !== 200) {
        return this.$message.error('获取数据失败!');
      }

      if (res.data && res.data.legend && res.data.series) {
        const legendData = res.data.legend.data || [];
        const seriesData = res.data.series.map(item => ({
          name: item.name,
          value: item.data.reduce((acc, curr) => acc + curr, 0)
        }));

        // 配置饼图
        this.pieChartOptions.legend.data = legendData;
        this.pieChartOptions.series[0].data = seriesData;

        // 配置折线图
        const dates = res.data.series.map(item => item.name);
        const values = res.data.series.map(item => item.data.reduce((acc, curr) => acc + curr, 0));

        this.lineChartOptions.xAxis.data = dates;
        this.lineChartOptions.series[0].data = values;

        // 渲染图表
        pieChart.setOption(this.pieChartOptions);
        lineChart.setOption(this.lineChartOptions);
      } else {
        this.$message.error('数据格式错误!');
      }
    } catch (error) {
      this.$message.error('获取数据失败，请稍后再试!');
      console.error(error);
    }
  }
};
</script>

<style scoped>
.chart-container {
  display: flex;
  justify-content: space-between;
}

.chart-left, .chart-right {
  width: 48%;  /* 确保两个图表宽度占比合适 */
}
</style>
