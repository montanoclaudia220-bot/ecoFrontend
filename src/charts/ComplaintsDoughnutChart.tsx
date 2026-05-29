import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import type { DashboardStats } from '../api/types';

ChartJS.register(ArcElement, Tooltip, Legend);

type Props = {
  stats: DashboardStats;
};

export default function ComplaintsDoughnutChart({ stats }: Props) {
  const data = {
    labels: ['Pendientes', 'En proceso', 'Resueltas'],
    datasets: [
      {
        label: 'Quejas',
        data: [stats.pendientes, stats.enProceso, stats.resueltas],
        backgroundColor: [
          'rgba(245, 158, 11, 0.82)',
          'rgba(14, 165, 233, 0.82)',
          'rgba(34, 197, 94, 0.82)',
        ],
        borderColor: '#ffffff',
        borderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  return <Doughnut data={data} options={options} />;
}
