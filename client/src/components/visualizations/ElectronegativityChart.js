import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ElectronegativityChart = ({ elements }) => {
  const { t } = useTranslation();
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });
  const [chartOptions, setChartOptions] = useState({});

  useEffect(() => {
    console.log("ElectronegativityChart - elements:", elements);
    if (!elements || elements.length === 0) return;

    // Process data for chart
    const periodData = {};

    // Get all possible group numbers (1-18)
    const allGroups = Array.from({ length: 18 }, (_, i) => i + 1);

    // Filter elements with valid electronegativity and period
    elements.filter(element =>
      element.electronegativity_pauling &&
      element.period &&
      element.period <= 7 &&
      element.group
    ).forEach(element => {
      const period = element.period;
      if (!periodData[period]) {
        periodData[period] = [];
      }
      periodData[period].push({
        symbol: element.symbol,
        name: element.name,
        electronegativity: element.electronegativity_pauling,
        group: element.group
      });
    });

    // Sort elements by group within each period
    Object.keys(periodData).forEach(period => {
      periodData[period].sort((a, b) => a.group - b.group);
    });

    // Create datasets for each period with proper data mapping to groups
    const datasets = Object.keys(periodData)
      .sort((a, b) => Number(a) - Number(b))
      .map((period, index) => {
        const colors = [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
          'rgba(199, 199, 199, 1)'
        ];

        // Create a sparse array with data points at the correct group positions
        const dataPoints = [];
        const elementInfo = [];

        // Initialize with null values for all groups
        allGroups.forEach(group => {
          dataPoints[group - 1] = null;
          elementInfo[group - 1] = null;
        });

        // Fill in actual data where we have elements
        periodData[period].forEach(element => {
          dataPoints[element.group - 1] = element.electronegativity;
          elementInfo[element.group - 1] = {
            symbol: element.symbol,
            name: element.name
          };
        });

        return {
          label: `Period ${period}`,
          data: dataPoints,
          borderColor: colors[index % colors.length],
          backgroundColor: colors[index % colors.length].replace('1)', '0.2)'),
          tension: 0.1,
          pointRadius: 5,
          pointHoverRadius: 7,
          spanGaps: true, // Connect lines across gaps (null values)
          elementInfo: elementInfo // Store element info for tooltips
        };
      });

    // Set chart data with group numbers as labels
    setChartData({
      labels: allGroups.map(group => group.toString()),
      datasets: datasets
    });

    // Set chart options
    setChartOptions({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: false, // Hide the title to prevent duplication with the tab title
          text: t('visualizations.electronegativity')
        },
        tooltip: {
          callbacks: {
            title: function(context) {
              const datasetIndex = context[0].datasetIndex;
              const dataIndex = context[0].dataIndex;
              const elementInfo = datasets[datasetIndex].elementInfo[dataIndex];
              return elementInfo ? `${elementInfo.symbol} (${elementInfo.name})` : 'No element';
            },
            label: function(context) {
              if (context.raw === null) return 'No data';
              return `${context.dataset.label}: ${context.raw.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: false,
          title: {
            display: true,
            text: 'Electronegativity (Pauling)'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Group Number'
          },
          ticks: {
            callback: function(value, index) {
              // Show every second tick on smaller screens
              return index % 2 === 0 ? allGroups[index] : '';
            }
          }
        }
      }
    });
  }, [elements, t]);

  return (
    <div className="h-[400px] md:h-[500px]">
      <Line data={chartData} options={chartOptions} />
    </div>
  );
};

export default ElectronegativityChart;
