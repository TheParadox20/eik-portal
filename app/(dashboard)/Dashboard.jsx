'use client'

import { useState } from "react";
import useSWR from "swr";
import Image from "next/image";
import { ArrowTrendingDownIcon, ArrowTrendingUpIcon, UsersIcon } from "@heroicons/react/24/outline";
import { fetcher } from "@/app/lib/data";
import Spinner from "@/app/ui/Spinner";
import LoginChart from "@/app/ui/charts/Bar";
import RevenueChart from "@/app/ui/charts/Line";
import CertificateChart from "@/app/ui/charts/Pie";
import Overlay from "@/app/ui/overlay";
import { CalenderRange } from "@/app/ui/Calender";

const periods = ['Today', 'Yesterday', '7D', '30D', '3M', '6M', '12M'];
const categories = ['Student', 'Fellow', 'Lead', 'Associate', 'Honorary', 'Affiliate', 'Firm'];
const number = new Intl.NumberFormat('en-KE');

function Comparison({metric}) {
    if (metric.quantity === metric.previous) return <span>No change from previous period</span>;
    if (metric.previous === 0) return <span>Previous period had no activity</span>;
    const Arrow = metric.trend ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
    return (
        <span className={`flex items-center gap-2 ${metric.trend ? 'text-primary' : 'text-warning'}`}>
            <Arrow className="w-5 h-5" />
            {metric.rate}% {metric.trend ? 'up' : 'down'} from previous period
        </span>
    );
}

function StatCard({title, value, icon, children}) {
    return (
        <div className="bg-tertiary bg-opacity-15 px-6 py-4 rounded-md w-80 shrink-0">
            <div className="flex justify-between mb-4">
                <div>
                    <div className="mb-4 lg:text-xs 2xl:text-base">{title}</div>
                    <div className="text-2xl font-bold lg:text-xl 2xl:text-2xl">{value}</div>
                </div>
                <div className="flex items-center self-start rounded-lg bg-primary bg-opacity-25 p-3">{icon}</div>
            </div>
            <div className="text-sm">{children}</div>
        </div>
    );
}

export default function Dashboard() {
    const [category, setCategory] = useState('');
    const [period, setPeriod] = useState('7D');
    const [custom, setCustom] = useState({from: '', to: ''});
    const [showCalendar, setShowCalendar] = useState(false);
    const filters = {period, category, ...(period === 'Custom' ? custom : {})};
    const {data, error, mutate} = useSWR(['/summary', filters], key => fetcher(key, { throwOnError: true }));

    function applyDates(range) {
        setCustom(range);
        setPeriod('Custom');
        setShowCalendar(false);
    }

    return (
        <>
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-3">
                <h2 className="text-2xl font-bold text-primary">Dashboard</h2>
                <div className="flex overflow-x-auto max-w-full py-2 items-center">
                    <select aria-label="Member category" className="border-2 rounded-lg p-2 mr-2" value={category} onChange={e => setCategory(e.target.value)}>
                        <option value="">All categories</option>
                        {categories.map(name => <option key={name} value={name}>{name} membership</option>)}
                    </select>
                    {periods.map(value => (
                        <button key={value} aria-pressed={period === value} onClick={() => setPeriod(value)}
                            className={`py-1 ${period === value ? 'bg-secondary text-white px-8 rounded-sm' : 'border-r-2 border-gray-200 px-3'}`}>
                            {value}
                        </button>
                    ))}
                    <button aria-pressed={period === 'Custom'} onClick={() => setShowCalendar(true)}
                        className={`ml-2 border-2 rounded-lg py-2 px-3 ${period === 'Custom' ? 'bg-secondary text-white' : ''}`}>
                        Custom
                    </button>
                </div>
            </div>
            {error ? (
                <div role="alert">Unable to load dashboard statistics. <button className="underline" onClick={() => mutate()}>Retry</button></div>
            ) : !data ? <Spinner internal /> : (
                <>
                    <p className="mb-3 text-sm">{data.period.from} – {data.period.to}</p>
                    <div className="flex gap-10 overflow-x-auto px-4">
                        <StatCard title="Member Count" value={number.format(data.members)} icon={<UsersIcon className="text-primary w-8 h-8" />}>
                            As of {data.period.to}
                        </StatCard>
                        {[
                            ['revenue', 'Total Revenue', 'bag'],
                            ['logins', 'Total Logins', 'login'],
                            ['print', 'Print Certificate Requests', 'printer'],
                        ].map(([key, title, icon]) => (
                            <StatCard key={key} title={title} value={`${key === 'revenue' ? 'KES ' : ''}${number.format(data[key].quantity)}`}
                                icon={<Image src={`/icons/${icon}.svg`} width={32} height={32} alt="" />}>
                                <Comparison metric={data[key]} />
                            </StatCard>
                        ))}
                    </div>
                    <div className="mt-10"><RevenueChart series={data.series} /></div>
                    <div className="flex flex-col md:flex-row gap-10 justify-between my-24">
                        <LoginChart series={data.series} />
                        <CertificateChart counts={data.certificates} />
                    </div>
                </>
            )}
            {showCalendar && (
                <Overlay id="dashboard-calendar" control={() => setShowCalendar(false)} className="flex items-center justify-center">
                    <CalenderRange initialRange={custom.from ? custom : data?.period ?? custom} onApply={applyDates} onCancel={() => setShowCalendar(false)} />
                </Overlay>
            )}
        </>
    );
}
