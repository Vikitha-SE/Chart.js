import React, { useRef, useState, useEffect } from "react";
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
import styles from "./MixedChart.module.css";

const hoverFadePlugin = {
  id: "hoverFadePlugin",

  beforeDatasetDraw(chart, args) {
    const active = chart.getActiveElements();
    if (!active.length) return;

    const hoveredDatasetIndex = active[0].datasetIndex;
    const ctx = chart.ctx;

    if (args.index !== hoveredDatasetIndex) {
      ctx.save();
      ctx.globalAlpha = 0.25;
    }
  },

  afterDatasetDraw(chart, args) {
    const active = chart.getActiveElements();
    if (!active.length) return;

    const hoveredDatasetIndex = active[0].datasetIndex;

    if (args.index !== hoveredDatasetIndex) {
      chart.ctx.restore();
    }
  },
};

const axisTitleVerticalLinePlugin = {
  id: "axisTitleVerticalLinePlugin",
  afterDraw(chart) {
    const { ctx, chartArea, scales } = chart;

    const drawLine = (scale, text, color, offsetX) => {
      if (!scale) return;
      const x = scale.left + offsetX;
      const midY = (chartArea.top + chartArea.bottom) / 2;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(x, chartArea.top);
      ctx.lineTo(x, midY - 30);
      ctx.moveTo(x, midY + 30);
      ctx.lineTo(x, chartArea.bottom);
      ctx.stroke();

      ctx.translate(x, midY);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = color;
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };

    drawLine(scales.y, "Label 1", "#05b6f6ff", 11);
    drawLine(scales.y1, "Label 2", "#080570ff", 40);
    drawLine(scales.y2, "Label 3", "#1fc027ff", 40);
  },
};

const bottomTagPlugin = {
  id: "bottomTagPlugin",
  afterDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const xScale = scales.x;
    if (!chartArea || !xScale) return;

    const tags = [
      { text: "Optimized", index: 1, bg: "#ebfbee", color: "#1fc027ff", row: 0 },
      { text: "Customized", index: 3, bg: "#e0f4ff", color: "#05b6f6ff", row: 0 },
      { text: "  Hourly  ", index: null, bg: "#f3efefff", color: "#888", row: 2, line: true, border: true },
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

      if (x === null) {
        x = chartArea.left + (chartArea.right - chartArea.left) / 2;
      }

      ctx.fillStyle = bg;
      ctx.fillRect(x - width / 2, y, width, height);

      const lineLength = 700;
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

      

      ctx.restore();
    };

    tags.forEach((tag) => {
      const x = tag.index !== null ? xScale.getPixelForValue(tag.index) : null;
      drawTag(x, tag.text, tag.bg, tag.color, tag.row, tag.line, tag.border);
    });
  },
};

const htmlLegendPlugin = {
  id: "htmlLegend",
  afterUpdate(chart, args, options) {
    const container = document.getElementById(options.containerID);
    if (!container) return;

    container.innerHTML = "";
    const ul = document.createElement("ul");
    ul.className = styles.legend;

    const order = ["Label 1", "Label 2", "Label 3"];

    order.forEach((label) => {
      const index = chart.data.datasets.findIndex(
        (ds) => ds.label === label
      );
      if (index === -1) return;

      const ds = chart.data.datasets[index];

      const li = document.createElement("li");
      li.className = `${styles.legendItem} ${
        label === "Label 3" ? styles.lineLegend : styles.barLegend
      }`;

      li.onclick = () => {
        chart.setDatasetVisibility(index, !chart.isDatasetVisible(index));
        chart.update();
      };

      const marker = document.createElement("span");
      marker.className = styles.marker;
      marker.style.background = ds.backgroundColor;
      marker.style.borderColor = ds.borderColor || ds.backgroundColor;

      const text = document.createElement("span");
      text.innerText = ds.label;

      li.appendChild(marker);
      li.appendChild(text);
      ul.appendChild(li);
    });

    container.appendChild(ul);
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
  bottomTagPlugin,
  htmlLegendPlugin,
  hoverFadePlugin 
);

function MixedChart() {
  const chartContainerRef = useRef(null); 
  const [scrollPosition, setScrollPosition] = useState(0); 

  const handleScroll = () => {
    if (chartContainerRef.current) {
      setScrollPosition(chartContainerRef.current.scrollLeft);
    }
  };

  useEffect(() => {
    const container = chartContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => {
        container.removeEventListener("scroll", handleScroll);
      };
    }
  }, []);

  const data = {
    labels: ["Option 1", "Option 2", "Option 3", "Option 4", "Option 5", "Option 6", "Option 7"],
    datasets: [
      {
        type: "line",
        label: "Label 3",
        data: [53, 39, 67, 38, 43, 62, 36],
        borderColor: "#1fc027ff",
        backgroundColor: "#1fc027ff",
        pointRadius: 6,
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
    layout: { padding: { bottom: 120 } },
    plugins: {
      legend: { display: false },
      htmlLegend: { containerID: "legend-container" },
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
    interaction: {
  mode: "nearest",
  intersect: true,
},
hover: {
  mode: "nearest",
  intersect: true,
},

  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div id="legend-container" />
        <div className={styles.chartWrapper}>
          <div
            className={styles.chartContent}
            ref={chartContainerRef} 
            style={{ overflowX: "auto", paddingBottom: "20px" }} 
          >
            <Bar data={data} options={options} />
          </div>

          <div
            className={styles.customScrollbar}
            style={{
              position: "absolute",
              bottom: "0",
              left: "0",
              right: "0",
              height: "8px",
              backgroundColor: "#ccc",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: `${(scrollPosition / (chartContainerRef.current?.scrollWidth || 1)) * 100}%`,
                height: "100%",
                backgroundColor: "#05b6f6ff",
                borderRadius: "4px",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default MixedChart;

