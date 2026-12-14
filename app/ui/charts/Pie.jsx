import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import Top from './Top';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function CertificateChart({counts}) {
    const data = {
        labels: ['Verified', 'Unverified'],
        datasets: [{
            data: [counts.verified, counts.unverified],
            backgroundColor: ['#1083AC', '#C64130'],
        }],
    };
    return (
        <section className="md:w-1/2">
            <Top title="Certificate verification" />
            {counts.verified + counts.unverified > 0 ? (
                <>
                    <p className="text-sm">Created in this period · {counts.verified} verified · {counts.unverified} unverified</p>
                    <div className="h-80 md:h-[30vh]">
                        <Pie data={data} options={{maintainAspectRatio: false}} />
                    </div>
                </>
            ) : <p>No certificates created in this period.</p>}
        </section>
    );
}
