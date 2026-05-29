import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { DashboardStats } from '../api/types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type Props = {
  stats: DashboardStats;
};

export default function TotalsBarChart({ stats }: Props) {
  const data = {
    labels: ['Rutas', 'Barrios', 'Vehiculos', 'Quejas'],
    datasets: [
      {
        label: 'Registros',
        data: [stats.rutas, stats.barrios, stats.vehiculos, stats.quejas],
        backgroundColor: [
          'rgba(20, 184, 166, 0.75)',
          'rgba(14, 165, 233, 0.75)',
          'rgba(245, 158, 11, 0.75)',
          'rgba(244, 63, 94, 0.75)',
        ],
        borderColor: [
          'rgb(13, 148, 136)',
          'rgb(2, 132, 199)',
          'rgb(217, 119, 6)',
          'rgb(225, 29, 72)',
        ],
        borderRadius: 6,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
    },
  };

  return <Bar data={data} options={options} />;
}
