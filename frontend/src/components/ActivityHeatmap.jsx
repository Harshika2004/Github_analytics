// import React from 'react';
// import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
// import { FaCalendarAlt } from 'react-icons/fa';

// const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// const hours = [
//   '12am', '1am', '2am', '3am', '4am', '5am', '6am', '7am', '8am', '9am', '10am', '11am',
//   '12pm', '1pm', '2pm', '3pm', '4pm', '5pm', '6pm', '7pm', '8pm', '9pm', '10pm', '11pm'
// ];

// export default function ActivityHeatmap({ activity }) {
//   // Transform data for Scatter Chart
//   const data = [];
  
//   // Initialize grid with 0 counts
//   for (let d = 0; d < 7; d++) {
//     for (let h = 0; h < 24; h++) {
//       const found = activity?.find(a => a.day === d && a.hour === h);
//       // Only add points where there is activity to keep chart clean, or add all for full grid
//       // Let's add points only where count > 0 to look like bubbles
//       // Actually, better to have a count. Our backend currently sends just raw events.
//       // We need to aggregate them first.
//     }
//   }

//   // Aggregate raw data
//   const counts = {};
//   activity?.forEach(item => {
//     const key = `${item.day}-${item.hour}`;
//     counts[key] = (counts[key] || 0) + 1;
//   });

//   // Create final data array
//   Object.keys(counts).forEach(key => {
//     const [d, h] = key.split('-').map(Number);
//     data.push({
//       day: d,
//       hour: h,
//       count: counts[key],
//       z: counts[key] // For bubble size
//     });
//   });

//   // Custom Tooltip
//   const CustomTooltip = ({ active, payload }) => {
//     if (active && payload && payload.length) {
//       const d = payload[0].payload;
//       return (
//         <div className="glass-effect rounded-xl p-3 border border-white/20 shadow-xl backdrop-blur-md bg-black/80">
//           <p className="font-bold text-white">{days[d.day]} at {hours[d.hour]}</p>
//           <p className="text-sm text-gray-300">{d.count} commits</p>
//         </div>
//       );
//     }
//     return null;
//   };

//   if (!activity || activity.length === 0) return null;

//   return (
//     <div className="card col-span-1 lg:col-span-2">
//       <div className="flex items-center gap-3 mb-6">
//         <div className="p-2 bg-gradient-to-br from-green-400 to-cyan-500 rounded-lg shadow-lg">
//           <FaCalendarAlt className="w-5 h-5 text-white" />
//         </div>
//         <div>
//           <h3 className="text-2xl font-bold text-white">Developer Punch Card</h3>
//           <p className="text-sm text-gray-400">Commit activity by day and hour</p>
//         </div>
//       </div>

//       <div className="h-[300px] w-full">
//         <ResponsiveContainer width="100%" height="100%">
//           <ScatterChart
//             margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
//           >
//             <XAxis 
//               type="number" 
//               dataKey="hour" 
//               name="hour" 
//               domain={[0, 23]}
//               tickCount={24}
//               tickFormatter={(tick) => hours[tick] || ''}
//               stroke="#9ca3af"
//               tick={{ fontSize: 10 }}
//             />
//             <YAxis 
//               type="number" 
//               dataKey="day" 
//               name="day" 
//               domain={[0, 6]}
//               tickCount={7}
//               tickFormatter={(tick) => days[tick] || ''}
//               stroke="#9ca3af"
//               reversed // Sun at top
//             />
//             <ZAxis type="number" dataKey="count" range={[50, 400]} name="commits" />
//             <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
//             <Scatter data={data} fill="#34d399">
//               {data.map((entry, index) => (
//                 <Cell key={`cell-${index}`} fill={entry.count > 5 ? '#10b981' : '#6ee7b7'} />
//               ))}
//             </Scatter>
//           </ScatterChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// }


import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { FaCalendarAlt, FaInfoCircle } from 'react-icons/fa';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fullDays = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const hours = [
  '12am', '1am', '2am', '3am', '4am', '5am', '6am', '7am', '8am', '9am', '10am', '11am',
  '12pm', '1pm', '2pm', '3pm', '4pm', '5pm', '6pm', '7pm', '8pm', '9pm', '10pm', '11pm'
];

export default function ActivityHeatmap({ activity }) {
  
  // Aggregate raw data
  const counts = {};
  activity?.forEach(item => {
    const key = `${item.day}-${item.hour}`;
    counts[key] = (counts[key] || 0) + 1;
  });

  // Create final data array
  const data = [];
  Object.keys(counts).forEach(key => {
    const [d, h] = key.split('-').map(Number);
    data.push({
      day: d,
      hour: h,
      count: counts[key],
      z: counts[key] // For bubble size
    });
  });

  // Custom Tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="glass-effect rounded-xl p-3 border border-white/20 shadow-xl backdrop-blur-md bg-black/80">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            <p className="font-bold text-white">{fullDays[d.day]} at {hours[d.hour]}</p>
          </div>
          <p className="text-sm text-gray-300 pl-4">
            <span className="text-green-400 font-bold">{d.count}</span> commits (combined)
          </p>
        </div>
      );
    }
    return null;
  };

  if (!activity || activity.length === 0) return null;

  return (
    <div className="card col-span-1 lg:col-span-2">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-green-400 to-cyan-500 rounded-lg shadow-lg">
            <FaCalendarAlt className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">Weekly Work Habits</h3>
            <p className="text-sm text-gray-400">
              Aggregated commit pattern (Last 100 commits)
            </p>
          </div>
        </div>

        {/* Legend / Info Badge */}
        <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-sm">
          <FaInfoCircle className="text-green-400 text-xs" />
          <span className="text-xs text-gray-400">Larger bubbles = More activity</span>
        </div>
      </div>

      <div className="h-[350px] w-full bg-black/20 rounded-xl p-2 border border-white/5">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={true} vertical={false} />
            
            <XAxis 
              type="number" 
              dataKey="hour" 
              name="hour" 
              domain={[0, 23]}
              tickCount={24}
              tickFormatter={(tick) => hours[tick] ? hours[tick].replace('m', '') : ''} // Shorten labels (12a, 1p)
              stroke="#6b7280"
              tick={{ fontSize: 10 }}
              interval={0} // Show all ticks
            />
            <YAxis 
              type="number" 
              dataKey="day" 
              name="day" 
              domain={[0, 6]}
              tickCount={7}
              tickFormatter={(tick) => days[tick] || ''}
              stroke="#6b7280"
              tick={{ fontSize: 12, fontWeight: 500 }}
              reversed // Sun at top
              width={40}
            />
            {/* Increased Range for bigger bubbles */}
            <ZAxis type="number" dataKey="count" range={[100, 500]} name="commits" />
            
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#ffffff30' }} />
            
            <Scatter data={data} fill="#34d399">
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.count > 5 ? '#10b981' : entry.count > 2 ? '#34d399' : '#6ee7b7'} 
                  fillOpacity={0.8}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
