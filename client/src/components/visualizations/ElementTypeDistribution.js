import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

const ElementTypeDistribution = ({ elements }) => {
  const { t } = useTranslation();
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });
  const [chartOptions, setChartOptions] = useState({});

  useEffect(() => {
    console.log("ElementTypeDistribution - elements:", elements);
    if (!elements || elements.length === 0) return;

    // Process data for chart
    const categoryCount = {};

    // Count elements by category
    elements.forEach(element => {
      if (element.category) {
        const category = element.category.trim();
        if (!categoryCount[category]) {
          categoryCount[category] = 0;
        }
        categoryCount[category]++;
      }
    });

    console.log("Categories:", categoryCount);

    // Sort categories by count
    const sortedCategories = Object.keys(categoryCount).sort(
      (a, b) => categoryCount[b] - categoryCount[a]
    );

    const counts = sortedCategories.map(category => categoryCount[category]);

    // Define colors for each category
    const backgroundColors = [
      'rgba(255, 99, 132, 0.6)',
      'rgba(54, 162, 235, 0.6)',
      'rgba(255, 206, 86, 0.6)',
      'rgba(75, 192, 192, 0.6)',
      'rgba(153, 102, 255, 0.6)',
      'rgba(255, 159, 64, 0.6)',
      'rgba(199, 199, 199, 0.6)',
      'rgba(83, 102, 255, 0.6)',
      'rgba(255, 99, 255, 0.6)',
      'rgba(99, 255, 132, 0.6)'
    ];

    const borderColors = backgroundColors.map(color =>
      color.replace('0.6)', '1)')
    );

    // Set chart data
    setChartData({
      labels: sortedCategories.map(category =>
        category.charAt(0).toUpperCase() + category.slice(1)
      ),
      datasets: [
        {
          data: counts,
          backgroundColor: backgroundColors.slice(0, sortedCategories.length),
          borderColor: borderColors.slice(0, sortedCategories.length),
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
          position: 'right',
          labels: {
            boxWidth: 15,
            padding: 15,
            font: {
              size: 12
            }
          }
        },
        title: {
          display: false, // Hide the title to prevent duplication with the tab title
          text: t('visualizations.elementTypes'),
          font: {
            size: 16,
            weight: 'bold'
          },
          padding: {
            top: 10,
            bottom: 20
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.raw || 0;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = Math.round((value / total) * 100);
              return `${label}: ${value} (${percentage}%)`;
            }
          }
        }
      }
    });
  }, [elements, t]);

  return (
    <div className="h-[400px] md:h-[500px] flex justify-center items-center">
      <div className="w-full max-w-2xl">
        <Doughnut data={chartData} options={chartOptions} />
      </div>
    </div>
  );
};

export default ElementTypeDistribution;
