import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import Top from './Top';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function LoginChart({series}) {
    const data = {
        labels: series.map(point => point.date),
        datasets: [{
            label: 'Successful logins',
            data: series.map(point => point.logins),
            backgroundColor: '#1083AC',
        }],
    };
    return (
        <section className="md:w-1/2">
            <Top title="Successful Logins" />
            <div className="h-80 md:h-[30vh]">
                <Bar data={data} options={{maintainAspectRatio: false, scales: {y: {beginAtZero: true, ticks: {precision: 0}}}}} />
            </div>
        </section>
    );
}
