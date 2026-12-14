import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import Top from './Top';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

export default function RevenueChart({series}) {
    const data = {
        labels: series.map(point => point.date),
        datasets: [{
            label: 'Revenue (KES)',
            data: series.map(point => point.revenue),
            borderColor: '#1083AC',
            backgroundColor: '#1083AC',
        }],
    };
    return (
        <section>
            <Top title="Total Revenue" />
            <div className="h-[30vh]">
                <Line data={data} options={{maintainAspectRatio: false, scales: {y: {beginAtZero: true}}}} />
            </div>
        </section>
    );
}
