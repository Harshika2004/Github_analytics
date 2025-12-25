// import React from 'react';
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
// import { FaChartLine } from 'react-icons/fa';

// export default function StarsChart({ snapshots }) {
//   const data = snapshots.map(s => ({
//     date: new Date(s.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
//     stars: s.stars,
//     forks: s.forks
//   }));

//   const CustomTooltip = ({ active, payload }) => {
//     if (active && payload && payload.length) {
//       return (
//         <div className="glass-effect rounded-xl p-4 shadow-2xl border border-white/20">
//           <p className="text-sm text-gray-300 mb-2">{payload[0].payload.date}</p>
//           {payload.map((entry, index) => (
//             <p key={index} className="text-sm font-semibold" style={{ color: entry.color }}>
//               {entry.name}: {entry.value.toLocaleString()}
//             </p>
//           ))}
//         </div>
//       );
//     }
//     return null;
//   };

//   return (
//     <div className="card space-y-4">
//       <div className="flex items-center gap-3">
//         <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
//           <FaChartLine className="w-5 h-5 text-white" />
//         </div>
//         <h3 className="text-2xl font-bold text-white">Growth Over Time</h3>
//       </div>
//       <ResponsiveContainer width="100%" height={350}>
//         <LineChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
//           <defs>
//             <linearGradient id="starsGradient" x1="0" y1="0" x2="0" y2="1">
//               <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.8}/>
//               <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.1}/>
//             </linearGradient>
//             <linearGradient id="forksGradient" x1="0" y1="0" x2="0" y2="1">
//               <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
//               <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
//             </linearGradient>
//           </defs>
//           <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
//           <XAxis 
//             dataKey="date" 
//             stroke="#9ca3af" 
//             tick={{ fill: '#9ca3af', fontSize: 12 }}
//             tickLine={{ stroke: '#ffffff20' }}
//           />
//           <YAxis 
//             stroke="#9ca3af" 
//             tick={{ fill: '#9ca3af', fontSize: 12 }}
//             tickLine={{ stroke: '#ffffff20' }}
//           />
//           <Tooltip content={<CustomTooltip />} />
//           <Legend 
//             wrapperStyle={{ paddingTop: '20px' }}
//             iconType="circle"
//           />
//           <Line 
//             type="monotone" 
//             dataKey="stars" 
//             stroke="#fbbf24" 
//             strokeWidth={3}
//             dot={{ fill: '#fbbf24', r: 4 }}
//             activeDot={{ r: 6, fill: '#fbbf24' }}
//             name="Stars"
//           />
//           <Line 
//             type="monotone" 
//             dataKey="forks" 
//             stroke="#3b82f6" 
//             strokeWidth={3}
//             dot={{ fill: '#3b82f6', r: 4 }}
//             activeDot={{ r: 6, fill: '#3b82f6' }}
//             name="Forks"
//           />
//         </LineChart>
//       </ResponsiveContainer>
//     </div>
//   );
// }

// frontend/src/components/StarsChart.jsx


// import React, { useMemo } from 'react';
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
// import { FaChartLine } from 'react-icons/fa';

// export default function StarsChart({ snapshots }) {
  
//   // Logic to calculate prediction
//   const chartData = useMemo(() => {
//     if (!snapshots || snapshots.length < 2) return [];

//     // 1. Format existing data
//     const data = snapshots.map(s => ({
//       date: new Date(s.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
//       stars: s.stars,
//       forks: s.forks,
//       isPrediction: false
//     }));

//     // 2. Calculate Growth Rate (Simple Linear Regression)
//     const first = snapshots[0];
//     const last = snapshots[snapshots.length - 1];
//     const daysDiff = (new Date(last.timestamp) - new Date(first.timestamp)) / (1000 * 60 * 60 * 24);
    
//     // Avoid division by zero
//     if (daysDiff <= 0) return data;

//     const starsGrowth = last.stars - first.stars;
//     const avgDailyGrowth = starsGrowth / daysDiff;

//     // 3. Generate Future Points (Next 30 Days)
//     const futurePoints = [];
//     let currentStars = last.stars;
//     let currentDate = new Date(last.timestamp);

//     // Add 3 points: +10 days, +20 days, +30 days
//     for (let i = 1; i <= 3; i++) {
//       currentDate.setDate(currentDate.getDate() + 10);
//       currentStars += avgDailyGrowth * 10;
      
//       futurePoints.push({
//         date: currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' (Est)',
//         predictedStars: Math.round(currentStars),
//         stars: null, // Real data null rahega
//         isPrediction: true
//       });
//     }

//     // Connect last real point to first prediction point
//     // (Tricky part: Recharts needs them to overlap visually)
//     // But simple way: just append future points
//     return [...data, ...futurePoints];
//   }, [snapshots]);

//   // Custom Tooltip
//   const CustomTooltip = ({ active, payload, label }) => {
//     if (active && payload && payload.length) {
//       const isPred = label.includes('(Est)');
//       return (
//         <div className="glass-effect rounded-xl p-3 border border-white/20 shadow-xl backdrop-blur-md bg-black/80">
//           <p className="text-gray-300 mb-1">{label}</p>
//           {payload.map((entry, index) => (
//             <p key={index} style={{ color: entry.color }} className="font-semibold">
//               {entry.name}: {entry.value.toLocaleString()}
//               {isPred && ' (Predicted)'}
//             </p>
//           ))}
//         </div>
//       );
//     }
//     return null;
//   };

//   if (!snapshots || snapshots.length === 0) return null;

//   return (
//     <div className="card space-y-4">
//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-3">
//           <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
//             <FaChartLine className="w-5 h-5 text-white" />
//           </div>
//           <div>
//             <h3 className="text-2xl font-bold text-white">Growth & Prediction</h3>
//             <p className="text-sm text-gray-400">Historical data + 30-day Forecast</p>
//           </div>
//         </div>
//       </div>
      
//       {/* Chart */}
//       <ResponsiveContainer width="100%" height={350}>
//         <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
//           <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
//           <XAxis 
//             dataKey="date" 
//             stroke="#9ca3af" 
//             tick={{ fill: '#9ca3af', fontSize: 12 }}
//             tickLine={{ stroke: '#ffffff20' }}
//           />
//           <YAxis 
//             stroke="#9ca3af" 
//             tick={{ fill: '#9ca3af', fontSize: 12 }}
//             tickLine={{ stroke: '#ffffff20' }}
//             domain={['auto', 'auto']} // Auto scale
//           />
//           <Tooltip content={<CustomTooltip />} />
//           <Legend wrapperStyle={{ paddingTop: '10px' }} />
          
//           {/* Real Stars Line (Solid) */}
//           <Line 
//             type="monotone" 
//             dataKey="stars" 
//             name="Stars" 
//             stroke="#fbbf24" 
//             strokeWidth={3}
//             dot={{ r: 4, fill: '#fbbf24' }}
//             connectNulls // Important: connect even if nulls exist
//           />
          
//           {/* Predicted Stars Line (Dashed) */}
//           {/* Note: We use the same line but styled differently? No, easier to use separate line */}
//            <Line 
//             type="monotone" 
//             dataKey="predictedStars" 
//             name="Prediction" 
//             stroke="#34d399" 
//             strokeWidth={3}
//             strokeDasharray="5 5" 
//             dot={{ r: 4, fill: '#34d399' }}
//             connectNulls
//           />

//           {/* Forks Line (Optional, keep it simple) */}
//           <Line 
//             type="monotone" 
//             dataKey="forks" 
//             name="Forks" 
//             stroke="#3b82f6" 
//             strokeWidth={2}
//             dot={false}
//             hide={true} // Hiding forks to focus on prediction, unhide if needed
//           />
//         </LineChart>
//       </ResponsiveContainer>
//     </div>
//   );
// }


import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { FaChartLine } from 'react-icons/fa';

export default function StarsChart({ snapshots }) {
  
  const chartData = useMemo(() => {
    if (!snapshots || snapshots.length === 0) return [];

    // 1. Format existing data
    const data = snapshots.map(s => {
        const timestamp = parseInt(s.timestamp) || s.timestamp;
        const dateObj = new Date(timestamp);
        return {
            date: dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            rawDate: dateObj,
            stars: s.stars,
            forks: s.forks,
            isPrediction: false
        };
    });

    // 👇 NEW LOGIC: If only 1 point, return it as is (No prediction)
    if (data.length < 2) {
        return data;
    }

    // 2. Calculate Growth Rate (Only if 2+ points exist)
    const first = data[0];
    const last = data[data.length - 1];
    const timeDiff = last.rawDate.getTime() - first.rawDate.getTime();
    const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
    
    if (daysDiff <= 0) return data;

    const starsGrowth = last.stars - first.stars;
    const avgDailyGrowth = starsGrowth / daysDiff;

    // 3. Generate Future Points
    const futurePoints = [];
    let currentStars = last.stars;
    let lastDateObj = new Date(last.rawDate); 

    for (let i = 1; i <= 3; i++) {
      const nextDate = new Date(lastDateObj);
      nextDate.setDate(nextDate.getDate() + (i * 10));
      const predictedStars = currentStars + (avgDailyGrowth * 10 * i);
      
      futurePoints.push({
        date: nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' (Est)',
        predictedStars: Math.round(predictedStars),
        stars: null,
        isPrediction: true
      });
    }

    // Connect lines
    const connectedData = [...data];
    connectedData[connectedData.length - 1] = {
        ...connectedData[connectedData.length - 1],
        predictedStars: last.stars
    };

    return [...connectedData, ...futurePoints];
  }, [snapshots]);

  if (!snapshots || snapshots.length === 0) return null;

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
          <FaChartLine className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white">Growth & Prediction</h3>
          <p className="text-sm text-gray-400">Historical data + Forecast</p>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
          <XAxis 
            dataKey="date" 
            stroke="#9ca3af" 
            tick={{ fill: '#9ca3af', fontSize: 12 }}
          />
          <YAxis 
            stroke="#9ca3af" 
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            domain={['auto', 'auto']} 
          />
          <Tooltip />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          
          {/* Real Stars Line */}
          <Line 
            type="monotone" 
            dataKey="stars" 
            name="Stars" 
            stroke="#fbbf24" 
            strokeWidth={3}
            dot={{ r: 6, fill: '#fbbf24' }} // Increased dot size for visibility
            activeDot={{ r: 8 }}
            isAnimationActive={false} // Prevent animation glitch on single point
          />
          
          {/* Prediction Line (Only shows if data exists) */}
           <Line 
            type="monotone" 
            dataKey="predictedStars" 
            name="Prediction" 
            stroke="#34d399" 
            strokeWidth={3}
            strokeDasharray="5 5" 
            dot={{ r: 4, fill: '#34d399' }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}


