import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const AtomicRadiusChart = ({ elements }) => {
  const { t } = useTranslation();
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });
  const [chartOptions, setChartOptions] = useState({});

  useEffect(() => {
    console.log("AtomicRadiusChart - elements:", elements);
    if (!elements || elements.length === 0) return;

    // Process data for chart
    const groupedElements = {};

    // Filter elements with valid group
    elements.filter(element => element.group && element.atomic_mass)
      .forEach(element => {
        const group = element.group;
        if (!groupedElements[group]) {
          groupedElements[group] = [];
        }
        groupedElements[group].push(element);
      });

    // Calculate average atomic mass for each group
    const groups = Object.keys(groupedElements).sort((a, b) => Number(a) - Number(b));
    const averageRadii = groups.map(group => {
      const groupElements = groupedElements[group];
      if (groupElements.length === 0) return 0;

      const sum = groupElements.reduce((acc, el) => acc + el.atomic_mass, 0);
      return sum / groupElements.length;
    });

    // Set chart data
    setChartData({
      labels: groups.map(group => `Group ${group}`),
      datasets: [
        {
          label: t('visualizations.atomicRadius'),
          data: averageRadii,
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }
      ]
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
          text: t('visualizations.atomicRadius')
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.raw.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Atomic Mass (u)'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Periodic Table Group'
          }
        }
      }
    });
  }, [elements, t]);

  return (
    <div className="h-[400px] md:h-[500px]">
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};

export default AtomicRadiusChart;
