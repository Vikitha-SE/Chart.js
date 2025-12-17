import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Bar } from "react-chartjs-2";

const axisTitleVerticalLinePlugin = {
  id: "axisTitleVerticalLinePlugin",
  afterDraw(chart) {
    const { ctx, chartArea, scales } = chart;

    const drawBrokenVerticalLine = (scale, text, color, offsetX = 0) => {
      if (!scale) return;

      const x = scale.left + offsetX;
      const yStart = chartArea.top;
      const yEnd = chartArea.bottom;

      const textHeight = 60;
      const yMiddle = yStart + (yEnd - yStart) / 2;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(x, yStart);
      ctx.lineTo(x, yMiddle - textHeight / 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, yMiddle + textHeight / 2);
      ctx.lineTo(x, yEnd);
      ctx.stroke();

      ctx.translate(x, yMiddle);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = color;
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillText(text, 0, 0);

      ctx.restore();
    };

    drawBrokenVerticalLine(scales.y, "Label 1", "#05b6f6ff", 8);
    drawBrokenVerticalLine(scales.y1, "Label 2", "#080570ff", 40);
    drawBrokenVerticalLine(scales.y2, "Label 3", "#1fc027ff", 40);
  },
};

const bottomTagPlugin = {
  id: "bottomTagPlugin",
  afterDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const xScale = scales.x;
    if (!chartArea || !xScale) return;

    const tags = [
      { text: "Optimized", index: 1, bg: "#ebfbee", color: "#1fc027ff", row: 0, line: false },
      { text: "Customized", index: 3, bg: "#e0f4ff", color: "#05b6f6ff", row: 0, line: false },
      { text: "   Hourly   ", index: null, bg: "#f3efefff", color: "#888", row: 2, line: true, border: true },
    ];

    const drawTag = (x, text, bg, color, row, line, border) => {
      const paddingX = 14;
      const height = 26;
      const rowSpacing = 8;
      const y = chartArea.bottom + 40 + row * (height + rowSpacing);

      ctx.save();
      ctx.font = "bold 12px Arial";

      const textWidth = ctx.measureText(text).width;
      const width = textWidth + paddingX * 2;

      if (x === null) x = chartArea.left + (chartArea.right - chartArea.left) / 2;

      ctx.fillStyle = bg;
      ctx.fillRect(x - width / 2, y, width, height);

      let lineLength = 625;
      if (line) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        const gap = textWidth + 6;

        ctx.beginPath();
        ctx.moveTo(x - lineLength, y + height / 2);
        ctx.lineTo(x - gap / 2, y + height / 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + gap / 2, y + height / 2);
        ctx.lineTo(x + lineLength, y + height / 2);
        ctx.stroke();
      }

      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + height / 2);

      if (border) {
        const borderPadding=1;
        const totalWidth = lineLength + width / 2 +borderPadding; 
        const borderY = y + height / 2 - 12; 
        const borderHeight = 24; 
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, 3]); 
        ctx.strokeRect(x - totalWidth, borderY, totalWidth * 2, borderHeight);
        ctx.setLineDash([]);
      }

      ctx.restore();
    };

    tags.forEach((tag) => {
      const x = tag.index !== null ? xScale.getPixelForValue(tag.index) : null;
      drawTag(x, tag.text, tag.bg, tag.color, tag.row, tag.line, tag.border);
    });
  },
};

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
  axisTitleVerticalLinePlugin,
  bottomTagPlugin
);

function MixedChart() {
  const data = {
    labels: ["Option 1","Option 2","Option 3","Option 4","Option 5","Option 6","Option 7"],
    datasets: [
      {
        type: "line",
        label: "Label 3",
        data: [53, 39, 67, 38, 43, 62, 36],
        borderColor: "#1fc027ff",
        backgroundColor: "#1fc027ff",
        pointBackgroundColor: "#1fc027ff",
        pointBorderColor: "white",
        pointRadius: 6,
        tension: 0,
        yAxisID: "y2",
      },
      {
        type: "bar",
        label: "Label 1",
        data: [350, 220, 320, 320, 300, 280, 240],
        backgroundColor: "#05b6f6ff",
        borderRadius: 8,
        yAxisID: "y",
        maxBarThickness: 40,
        categoryPercentage: 0.5,
      },
      {
        type: "bar",
        label: "Label 2",
        data: [78, 71, 43, 62, 70, 60, 70],
        backgroundColor: "#080570ff",
        borderRadius: 8,
        yAxisID: "y1",
        maxBarThickness: 40,
        categoryPercentage: 0.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    layout:{
      padding:{
        bottom:110,
      },
    },
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          usePointStyle: false,
          boxWidth: 12,
          boxlength: 12,
          padding: 20,
          font: { size: 13 },
          generateLabels: (chart) => {
            const items = chart.data.datasets.map((dataset, index) => ({
              text: dataset.label,
              fillStyle: dataset.backgroundColor || dataset.borderColor,
              hidden: !chart.isDatasetVisible(index),
              datasetIndex: index,
            }));
            const order = ["Label 1", "Label 2", "Label 3"];
            return order.map((label) => items.find((item) => item.text === label));
          },
        },
      },
      title: {
        display: true,
        text: "Test Chart",
        align: "start",
        font: { size: 20, weight: "600" },
        padding: { bottom: 20 },
      },
    },
    scales: {
      y: {
        position: "left",
        title: {
          display: true,
          color: "#05b6f6ff",
          font: { size: 14, weight: "bold" },
        },
        min: 0,
        max: 700,
        ticks: { stepSize: 100 },
        grid: { borderDash: [6, 6], color: "#DADADA" },
      },
      y1: {
        position: "right",
        min: 0,
        max: 100,
        title: { display: true, color: "#080570ff", font: { size: 14, weight: "bold" } },
        border: { display: false },
        grid: { drawOnChartArea: false, lineWidth: 0 },
      },
      y2: {
        position: "right",
        min: 0,
        max: 100,
        title: { display: true, color: "#1fc027ff", font: { size: 14, weight: "bold" } },
        border: { display: false },
        grid: { drawOnChartArea: false, lineWidth: 0 },
      },
      x: {
        grid: { display: false, barPercentage: 0.6, lineWidth: 0 },
      },
    },
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "820px",
        padding: "24px",
        background: "#F5F6F8",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          padding: "24px",
          height: "100%",
        }}
      >
        <div style={{ height: "520px" }}>
          <Bar data={data} options={options} />
        </div>
      </div>
    </div>
  );
}

export default MixedChart;
