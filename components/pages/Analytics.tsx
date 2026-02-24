import React from 'react';
import {
    TrendingUp,
    Users,
    Activity,
    Clock,
    Heart,
    AlertTriangle,
    CheckCircle,
    BarChart3,
    MapPin
} from 'lucide-react';

export const Analytics = () => {
    // Mock data for demo
    const stats = {
        totalPatients: 1247,
        earlyDetections: 342,
        timeSaved: 3421,
        accuracy: 92.31,
        activeUsers: 892,
        avgResponseTime: 28
    };

    const riskDistribution = [
        { level: 'Low', count: 782, color: 'from-green-400 to-emerald-500', percentage: 62.7 },
        { level: 'Medium', count: 341, color: 'from-yellow-400 to-orange-500', percentage: 27.3 },
        { level: 'High', count: 124, color: 'from-red-400 to-rose-500', percentage: 10.0 }
    ];

    const weeklyData = [
        { day: 'Mon', analyses: 45, detections: 12 },
        { day: 'Tue', analyses: 52, detections: 15 },
        { day: 'Wed', analyses: 38, detections: 9 },
        { day: 'Thu', analyses: 61, detections: 18 },
        { day: 'Fri', analyses: 48, detections: 11 },
        { day: 'Sat', analyses: 33, detections: 8 },
        { day: 'Sun', analyses: 29, detections: 6 }
    ];

    const topSymptoms = [
        { name: 'Cardiovascular Markers', count: 234, trend: '+12%' },
        { name: 'Respiratory Patterns', count: 187, trend: '+8%' },
        { name: 'Neurological Indicators', count: 156, trend: '+15%' },
        { name: 'Stress Biomarkers', count: 143, trend: '+5%' },
        { name: 'Fatigue Patterns', count: 98, trend: '-3%' }
    ];

    return (
        <div className="min-h-screen bg-sentinel-dark pt-24 pb-16">
            <div className="container mx-auto px-6">
                {/* Header */}
                <div className="mb-12">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sentinel-cyan to-sentinel-green flex items-center justify-center">
                            <BarChart3 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold text-white">
                                Analytics Dashboard
                            </h1>
                            <p className="text-sentinel-muted">Real-time platform metrics and insights</p>
                        </div>
                    </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <MetricCard
                        icon={<Users className="w-6 h-6" />}
                        label="Total Patients"
                        value={stats.totalPatients.toLocaleString()}
                        change="+12% this month"
                        positive={true}
                    />
                    <MetricCard
                        icon={<Heart className="w-6 h-6" />}
                        label="Early Detections"
                        value={stats.earlyDetections.toLocaleString()}
                        change="+18% this month"
                        positive={true}
                    />
                    <MetricCard
                        icon={<Clock className="w-6 h-6" />}
                        label="Time Saved (hours)"
                        value={stats.timeSaved.toLocaleString()}
                        change="+24% this month"
                        positive={true}
                    />
                    <MetricCard
                        icon={<Activity className="w-6 h-6" />}
                        label="ML Accuracy"
                        value={`${stats.accuracy}%`}
                        change="Validated"
                        positive={true}
                    />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    {/* Risk Distribution */}
                    <div className="lg:col-span-1 glass border border-white/10 rounded-2xl p-6">
                        <h3 className="text-xl font-bold text-white mb-6">
                            Risk Distribution
                        </h3>
                        <div className="space-y-4">
                            {riskDistribution.map((item, index) => (
                                <div key={index}>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm text-sentinel-muted">{item.level} Risk</span>
                                        <span className="text-white font-semibold">{item.count}</span>
                                    </div>
                                    <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full bg-gradient-to-r ${item.color} transition-all duration-1000`}
                                            style={{ width: `${item.percentage}%` }}
                                        />
                                    </div>
                                    <div className="text-right mt-1">
                                        <span className="text-xs text-sentinel-muted">{item.percentage}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Total */}
                        <div className="mt-6 pt-6 border-t border-white/10">
                            <div className=" flex justify-between items-center">
                                <span className="text-sentinel-muted">Total Analyzed</span>
                                <span className="text-white font-bold text-xl">
                                    {riskDistribution.reduce((sum, item) => sum + item.count, 0)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Weekly Activity */}
                    <div className="lg:col-span-2 glass border border-white/10 rounded-2xl p-6">
                        <h3 className="text-xl font-bold text-white mb-6">
                            Weekly Activity
                        </h3>
                        <div className="flex items-end justify-between h-64 gap-2">
                            {weeklyData.map((day, index) => {
                                const maxValue = Math.max(...weeklyData.map(d => d.analyses));
                                const height = (day.analyses / maxValue) * 100;

                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                        {/* Bar */}
                                        <div className="w-full flex flex-col items-center gap-1 flex-1">
                                            <div className="flex-1 w-full flex items-end">
                                                <div
                                                    className="w-full bg-gradient-to-t from-sentinel-cyan to-sentinel-green rounded-t-lg transition-all duration-500 hover:opacity-80 cursor-pointer relative group"
                                                    style={{ height: `${height}%` }}
                                                >
                                                    {/* Tooltip */}
                                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <div className="glass-high border border-sentinel-cyan/30 rounded-lg px-3 py-2 text-xs whitespace-nowrap">
                                                            <div className="text-white font-bold">{day.analyses} analyses</div>
                                                            <div className="text-sentinel-muted">{day.detections} detections</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-xs text-white font-semibold">{day.analyses}</span>
                                        </div>
                                        {/* Label */}
                                        <span className="text-xs text-sentinel-muted font-medium">{day.day}</span>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mt-6 pt-6 border-t border-white/10 flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-sentinel-cyan to-sentinel-green" />
                                <span className="text-sm text-sentinel-muted">Voice Analyses</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-red-400 to-rose-500" />
                                <span className="text-sm text-sentinel-muted">Early Detections</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Top Detected Patterns */}
                    <div className="glass border border-white/10 rounded-2xl p-6">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-sentinel-cyan" />
                            Top Detected Biomarkers
                        </h3>
                        <div className="space-y-4">
                            {topSymptoms.map((symptom, index) => (
                                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-sentinel-cyan/10 flex items-center justify-center text-sentinel-cyan font-bold text-sm">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <div className="text-white font-medium">{symptom.name}</div>
                                            <div className="text-xs text-sentinel-muted">{symptom.count} detections</div>
                                        </div>
                                    </div>
                                    <span className={`text-sm font-semibold ${symptom.trend.startsWith('+') ? 'text-green-400' : 'text-red-400'
                                        }`}>
                                        {symptom.trend}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Impact Metrics */}
                    <div className="glass border border-white/10 rounded-2xl p-6">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-sentinel-green" />
                            Platform Impact
                        </h3>
                        <div className="space-y-6">
                            <ImpactStat
                                label="Lives Potentially Saved"
                                value="342"
                                description="Through early detection"
                                icon={<Heart className="w-5 h-5 text-red-400" />}
                            />
                            <ImpactStat
                                label="Doctor Productivity"
                                value="+80%"
                                description="Time saved on documentation"
                                icon={<Clock className="w-5 h-5 text-sentinel-cyan" />}
                            />
                            <ImpactStat
                                label="Active Users Today"
                                value={stats.activeUsers.toString()}
                                description="Real-time platform usage"
                                icon={<Users className="w-5 h-5 text-sentinel-green" />}
                            />
                            <ImpactStat
                                label="Avg Response Time"
                                value={`${stats.avgResponseTime}ms`}
                                description="Real-time AI processing"
                                icon={<Activity className="w-5 h-5 text-yellow-400" />}
                            />
                        </div>
                    </div>
                </div>

                {/* Success Banner */}
                <div className="mt-12 glass-high border border-sentinel-green/30 bg-sentinel-green/5 rounded-2xl p-8">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-sentinel-green/20 flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-6 h-6 text-sentinel-green" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-white mb-2">
                                System Operating at Peak Performance
                            </h3>
                            <p className="text-sentinel-muted mb-4">
                                All AI models are operational with 99.8% uptime. Early detection capabilities are saving lives through proactive healthcare.
                            </p>
                            <div className="flex gap-6">
                                <div>
                                    <div className="text-sentinel-green font-bold text-2xl">92.31%</div>
                                    <div className="text-xs text-sentinel-muted">ML Accuracy</div>
                                </div>
                                <div>
                                    <div className="text-sentinel-green font-bold text-2xl">99.8%</div>
                                    <div className="text-xs text-sentinel-muted">Uptime</div>
                                </div>
                                <div>
                                    <div className="text-sentinel-green font-bold text-2xl">24/7</div>
                                    <div className="text-xs text-sentinel-muted">Active Monitoring</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Metric Card Component
const MetricCard = ({ icon, label, value, change, positive }: any) => (
    <div className="glass border border-white/10 rounded-xl p-6 hover:border-sentinel-cyan/30 transition-all">
        <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-sentinel-cyan/20 to-sentinel-green/20 flex items-center justify-center text-sentinel-cyan">
                {icon}
            </div>
            <span className={`text-xs font-semibold ${positive ? 'text-green-400' : 'text-red-400'}`}>
                {change}
            </span>
        </div>
        <div className="text-3xl font-bold text-white mb-1">{value}</div>
        <div className="text-sm text-sentinel-muted">{label}</div>
    </div>
);

// Impact Stat Component
const ImpactStat = ({ label, value, description, icon }: any) => (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
        <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center">
            {icon}
        </div>
        <div className="flex-1">
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-sm text-white">{label}</div>
            <div className="text-xs text-sentinel-muted">{description}</div>
        </div>
    </div>
);
