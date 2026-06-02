

//clode app
import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { getLastPalms, getAllPalms } from '../lib/authAndBusinessService';

const statusStyle = (s: string | null | undefined): React.CSSProperties => {
  const val = s?.trim() || '';
  if (!val) return { background:'#f1f0e8', color:'#888780' };
  const l = val.toLowerCase();
  if (l.includes('healthy') || l.includes('good')) return { background:'#eaf3de', color:'#27500A' };
  if (l.includes('moderate'))                       return { background:'#faeeda', color:'#633806' };
  if (l.includes('severe')  || l.includes('bad'))  return { background:'#fcebeb', color:'#791F1F' };
  return { background:'#E1F5EE', color:'#085041' };
};

const getStatus = (palm: any) =>
  palm.Status?.trim() || palm.status?.trim() || null;

const PalmsPage = () => {
  const [view, setView]             = useState<'last' | 'all'>('last');
  const [lastPalms, setLastPalms]   = useState<any[]>([]);
  const [allPalms, setAllPalms]     = useState<any[]>([]);
  const [loading, setLoading]       = useState(false);
  const [allLoading, setAllLoading] = useState(false);
  const [, navigate] = useLocation();

 useEffect(() => {
  (async () => {
    setLoading(true);
    try {
      const data = await getLastPalms();
      console.log("Last Palms:", data); // ← شوف شكل الـ response
      setLastPalms(Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  })();
}, []);

  const handleShowAll = async () => {
    if (allPalms.length === 0) {
      setAllLoading(true);
      try {
        const data = await getAllPalms(); // ← API 3: كل الـ histories
        setAllPalms(Array.isArray(data) ? data : []);
      } catch (e) { console.error(e); }
      finally { setAllLoading(false); }
    }
    setView('all');
  };

  // حساب الـ stats
  const needAttention = lastPalms.filter(p => {
    const s = getStatus(p)?.toLowerCase() ?? '';
    return s.includes('moderate') || s.includes('severe') || s.includes('bad');
  }).length;

  const totalChecks = allPalms.reduce((acc, p) => {
    const checks = p.Statues || p.statues || [];
    return acc + checks.length;
  }, 0);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'300px', flexDirection:'column', gap:'12px' }}>
      <div style={{ width:'28px', height:'28px', border:'2px solid #9FE1CB', borderTop:'2px solid #0F6E56', borderRadius:'50%', animation:'spin .8s linear infinite' }} />
      <p style={{ color:'#0F6E56', fontSize:'13px', margin:0 }}>Loading palms...</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ padding:'1.5rem', maxWidth:'640px', margin:'0 auto', fontFamily:'sans-serif' }}>

      {/* HEADER */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem' }}>
        <div>
          <h1 style={{ margin:0, fontSize:'18px', fontWeight:500, color:'var(--color-text-primary)' }}>My Palms</h1>
          <p style={{ margin:'2px 0 0', fontSize:'12px', color:'#0F6E56' }}>{lastPalms.length} palms registered</p>
        </div>
        {/* ← نخلة جديدة: palmId = null */}
        <button onClick={() => navigate('/detect/features')} style={primaryBtn}>+ New Palm Check</button>
      </div>

      {/* STATS */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'8px', marginBottom:'1.25rem' }}>
        <div style={statCard}>
          <p style={statLabel}>Total palms</p>
          <p style={statVal}>{lastPalms.length}</p>
        </div>
        <div style={statCard}>
          <p style={statLabel}>Checks done</p>
          <p style={statVal}>{totalChecks}</p>
        </div>
        <div style={{ ...statCard }}>
          <p style={statLabel}>Need attention</p>
          <p style={{ ...statVal, color: needAttention > 0 ? '#A32D2D' : 'var(--color-text-primary)' }}>{needAttention}</p>
        </div>
      </div>

      {/* TABS */}
      <div style={{ display:'flex', marginBottom:'1.25rem', border:'0.5px solid #9FE1CB', borderRadius:'10px', overflow:'hidden' }}>
        {(['last','all'] as const).map(t => (
          <button key={t}
            onClick={t === 'all' ? handleShowAll : () => setView('last')}
            style={{ flex:1, padding:'10px', fontSize:'13px', fontWeight: view===t ? 500 : 400,
              background: view===t ? '#0F6E56' : 'transparent',
              color: view===t ? 'white' : '#0F6E56',
              border:'none', cursor:'pointer', transition:'all .15s' }}>
            {t === 'last' ? 'Last check per palm' : allLoading ? 'Loading...' : 'Full history'}
          </button>
        ))}
      </div>

      {/* LAST CHECK VIEW */}
      {view === 'last' && (
        <div>
          {lastPalms.length === 0 && (
            <div style={{ textAlign:'center', padding:'3rem', color:'#0F6E56' }}>
              <p style={{ fontSize:'36px', margin:0 }}>🌴</p>
              <p style={{ fontSize:'14px', marginTop:'8px' }}>No palms yet</p>
              <button onClick={() => navigate('/detect/features')} style={{ ...primaryBtn, marginTop:'12px' }}>
                Add your first palm
              </button>
            </div>
          )}

          {lastPalms.map((palm: any, i: number) => {
            const status = getStatus(palm);
            const ss = statusStyle(status);
            return (
              <div key={palm.id ?? i} style={card}>
                <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px' }}>
                  <div style={avatarEl}>🌴</div>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:'14px', fontWeight:500, color:'var(--color-text-primary)' }}>
                      Palm <span style={idBadge}>#{palm.id}</span>
                    </p>
                    <p style={{ margin:'3px 0 0', fontSize:'11px', color:'#5DCAA5' }}>Last inspection result</p>
                  </div>
                  <span style={{ ...ss, fontSize:'11px', padding:'4px 12px', borderRadius:'20px', fontWeight:500, whiteSpace:'nowrap' }}>
                    {status ?? 'No check yet'}
                  </span>
                </div>

                <div style={{ height:'3px', borderRadius:'4px', background:'#E1F5EE', marginBottom:'12px', overflow:'hidden' }}>
                  <div style={{ height:'100%', width: status ? '100%' : '0%', background: ss.color as string, transition:'width .4s' }} />
                </div>

                <div style={{ display:'flex', gap:'6px' }}>
                  <button onClick={handleShowAll} style={outlineBtn}>
                    View full history →
                  </button>
                  {/* ← نخلة موجودة: بنبعت palmId */}
                  <button onClick={() => navigate(`/detect/features?palmId=${palm.id}`)} style={solidSmBtn}>
                    + Add Check
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL HISTORY VIEW */}
      {view === 'all' && (
        <div>
          {allPalms.length === 0 && (
            <p style={{ textAlign:'center', color:'#0F6E56', fontSize:'13px', padding:'2rem' }}>No history found</p>
          )}

          {allPalms.map((palm: any, i: number) => {
            const checks: any[] = palm.Statues || palm.statues || [];
            const palmId = palm.Palm_id ?? palm.palm_id ?? palm.id ?? i + 1;

            return (
              <div key={palmId} style={{ ...card, marginBottom:'14px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'12px' }}>
                  <div style={avatarEl}>🌴</div>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:'14px', fontWeight:500, color:'var(--color-text-primary)' }}>
                      Palm <span style={idBadge}>#{palmId}</span>
                    </p>
                    <p style={{ margin:'2px 0 0', fontSize:'11px', color:'#5DCAA5' }}>
                      {checks.length} check{checks.length !== 1 ? 's' : ''} recorded
                    </p>
                  </div>
                </div>

                {checks.length === 0 ? (
                  <div style={{ padding:'10px 12px', background:'#E1F5EE', borderRadius:'8px', fontSize:'12px', color:'#085041', marginBottom:'12px' }}>
                    No checks recorded yet for this palm
                  </div>
                ) : (
                  <div style={{ marginBottom:'12px' }}>
                    {checks.map((item: any, j: number) => {
                      const val = typeof item === 'string' ? item?.trim() : item?.status?.trim() ?? item?.Status?.trim() ?? '—';
                      const ss  = statusStyle(val === '—' ? null : val);
                      const isLast = j === checks.length - 1;
                      return (
                        <div key={j} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
                          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', paddingTop:'3px' }}>
                            <div style={{ width:'10px', height:'10px', borderRadius:'50%', background: isLast ? '#0F6E56' : '#9FE1CB', flexShrink:0 }} />
                            {!isLast && <div style={{ width:'1px', height:'28px', background:'#9FE1CB' }} />}
                          </div>
                          <div style={{ flex:1, paddingBottom: isLast ? 0 : '8px' }}>
                            <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                              <span style={{ fontSize:'11px', color:'#085041', fontWeight:500 }}>Check {j+1}</span>
                              {isLast && <span style={{ fontSize:'10px', background:'#E1F5EE', color:'#0F6E56', padding:'1px 6px', borderRadius:'10px' }}>latest</span>}
                            </div>
                            <span style={{ ...ss, display:'inline-block', fontSize:'12px', fontWeight:500, padding:'2px 10px', borderRadius:'20px', marginTop:'3px' }}>
                              {val}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ height:'0.5px', background:'#9FE1CB', marginBottom:'10px' }} />

                {/* ← نخلة موجودة: بنبعت palmId */}
                <button onClick={() => navigate(`/detect/features?palmId=${palmId}`)} style={outlineBtn}>
                  + Add new check for Palm #{palmId}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

const primaryBtn: React.CSSProperties = {
  padding:'8px 16px', background:'#0F6E56', color:'white',
  border:'none', borderRadius:'8px', cursor:'pointer',
  fontSize:'13px', fontWeight:500,
};

const outlineBtn: React.CSSProperties = {
  flex:1, padding:'8px 12px', background:'transparent',
  color:'#085041', border:'0.5px solid #5DCAA5',
  borderRadius:'8px', cursor:'pointer', fontSize:'12px',
  fontWeight:500, textAlign:'left' as const,
};

const solidSmBtn: React.CSSProperties = {
  padding:'8px 14px', background:'#0F6E56', color:'white',
  border:'none', borderRadius:'8px', cursor:'pointer',
  fontSize:'12px', fontWeight:500, whiteSpace:'nowrap' as const,
};

const card: React.CSSProperties = {
  padding:'14px', marginBottom:'10px',
  border:'0.5px solid #9FE1CB', borderRadius:'12px',
  background:'var(--color-background-primary)',
  width:'100%', boxSizing:'border-box' as const,
};

const avatarEl: React.CSSProperties = {
  width:'36px', height:'36px', borderRadius:'50%',
  background:'#E1F5EE', display:'flex', alignItems:'center',
  justifyContent:'center', fontSize:'16px', flexShrink:0,
};

const idBadge: React.CSSProperties = {
  fontFamily:'monospace', background:'#E1F5EE',
  color:'#085041', padding:'1px 6px',
  borderRadius:'4px', fontSize:'13px',
};

const statCard: React.CSSProperties = {
  background:'var(--color-background-secondary)',
  borderRadius:'var(--border-radius-md)',
  padding:'10px 12px',
};

const statLabel: React.CSSProperties = {
  fontSize:'11px', color:'var(--color-text-secondary)', margin:'0 0 4px',
};

const statVal: React.CSSProperties = {
  fontSize:'20px', fontWeight:500, color:'var(--color-text-primary)', margin:0,
};

export default PalmsPage;












//web calude
// import { useState, useEffect } from 'react';
// import { useLocation } from 'wouter';
// import { getLastPalms, getAllPalms } from '../lib/authAndBusinessService';

// const statusStyle = (s: string | null | undefined): React.CSSProperties => {
//   const val = s?.trim() || '';
//   if (!val) return { background:'#f1f0e8', color:'#888780' };
//   const l = val.toLowerCase();
//   if (l.includes('healthy') || l.includes('good')) return { background:'#eaf3de', color:'#27500A' };
//   if (l.includes('moderate'))                       return { background:'#faeeda', color:'#633806' };
//   if (l.includes('severe')  || l.includes('bad'))  return { background:'#fcebeb', color:'#791F1F' };
//   return { background:'#E1F5EE', color:'#085041' };
// };

// const getStatus = (palm: any) =>
//   palm.Status?.trim() || palm.status?.trim() || null;

// const PalmsPage = () => {
//   const [view, setView]           = useState<'last' | 'all'>('last');
//   const [lastPalms, setLastPalms] = useState<any[]>([]);
//   const [allPalms, setAllPalms]   = useState<any[]>([]);
//   const [loading, setLoading]     = useState(false);
//   const [allLoading, setAllLoading] = useState(false);
//   const [, navigate] = useLocation();

//   useEffect(() => {
//     (async () => {
//       setLoading(true);
//       try {
//         const data = await getLastPalms();
//         setLastPalms(Array.isArray(data) ? data : []);
//       } catch (e) { console.error(e); }
//       finally { setLoading(false); }
//     })();
//   }, []);

//   const handleShowAll = async () => {
//     if (allPalms.length === 0) {
//       setAllLoading(true);
//       try {
//         const data = await getAllPalms();
//         setAllPalms(Array.isArray(data) ? data : []);
//       } catch (e) { console.error(e); }
//       finally { setAllLoading(false); }
//     }
//     setView('all');
//   };

//   if (loading) return (
//     <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'300px', flexDirection:'column', gap:'12px' }}>
//       <div style={{ width:'28px', height:'28px', border:'2px solid #9FE1CB', borderTop:'2px solid #0F6E56', borderRadius:'50%', animation:'spin .8s linear infinite' }} />
//       <p style={{ color:'#0F6E56', fontSize:'13px', margin:0 }}>Loading palms...</p>
//       <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
//     </div>
//   );

//   return (
//     <div style={{ padding:'1.5rem', maxWidth:'640px', margin:'0 auto', fontFamily:'sans-serif' }}>

//       {/* HEADER */}
//       <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem' }}>
//         <div>
//           <h1 style={{ margin:0, fontSize:'18px', fontWeight:500, color:'var(--color-text-primary)' }}>My Palms</h1>
//           <p style={{ margin:'2px 0 0', fontSize:'12px', color:'#0F6E56' }}>{lastPalms.length} palms registered</p>
//         </div>
//         <button onClick={() => navigate('/detect/features')} style={primaryBtn}>+ New Check</button>
//       </div>

//       {/* TABS */}
//       <div style={{ display:'flex', marginBottom:'1.25rem', border:'0.5px solid #9FE1CB', borderRadius:'10px', overflow:'hidden' }}>
//         {(['last','all'] as const).map(t => (
//           <button key={t}
//             onClick={t === 'all' ? handleShowAll : () => setView('last')}
//             style={{ flex:1, padding:'9px', fontSize:'13px', fontWeight: view===t ? 500 : 400,
//               background: view===t ? '#0F6E56' : 'transparent',
//               color: view===t ? 'white' : '#0F6E56',
//               border:'none', cursor:'pointer', transition:'all .15s' }}>
//             {t === 'last' ? 'Last Check per Palm' : allLoading ? 'Loading...' : 'Full History'}
//           </button>
//         ))}
//       </div>

//       {/* LAST CHECK VIEW */}
//       {view === 'last' && (
//         <div>
//           {lastPalms.length === 0 && (
//             <div style={{ textAlign:'center', padding:'3rem', color:'#0F6E56' }}>
//               <p style={{ fontSize:'36px', margin:0 }}>🌴</p>
//               <p style={{ fontSize:'14px', marginTop:'8px' }}>No palms yet</p>
//               <button onClick={() => navigate('/detect/features')} style={{ ...primaryBtn, marginTop:'12px' }}>
//                 Add your first palm
//               </button>
//             </div>
//           )}

//           {lastPalms.map((palm: any, i: number) => {
//             const status = getStatus(palm);
//             const ss = statusStyle(status);
//             return (
//               <div key={palm.id ?? i} style={card}>

//                 {/* Palm header */}
//                 <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px' }}>
//                   <div style={avatarEl}>🌴</div>
//                   <div style={{ flex:1 }}>
//                     <p style={{ margin:0, fontSize:'14px', fontWeight:500, color:'var(--color-text-primary)' }}>
//                       Palm <span style={{ fontFamily:'monospace', background:'#E1F5EE', color:'#085041', padding:'1px 6px', borderRadius:'4px', fontSize:'13px' }}>#{palm.id}</span>
//                     </p>
//                     <p style={{ margin:'3px 0 0', fontSize:'11px', color:'#5DCAA5' }}>Last inspection result</p>
//                   </div>
//                   <span style={{ ...ss, fontSize:'11px', padding:'4px 12px', borderRadius:'20px', fontWeight:500, whiteSpace:'nowrap' }}>
//                     {status ?? 'No check yet'}
//                   </span>
//                 </div>

//                 {/* Status bar — visual indicator */}
//                 <div style={{ height:'3px', borderRadius:'4px', background:'#E1F5EE', marginBottom:'12px', overflow:'hidden' }}>
//                   <div style={{ height:'100%', width: status ? '100%' : '0%', background: ss.color as string, transition:'width .4s' }} />
//                 </div>

//                 {/* Actions */}
//                 <div style={{ display:'flex', gap:'6px' }}>
//                   <button onClick={handleShowAll} style={outlineBtn}>
//                     View full history →
//                   </button>
//                   <button onClick={() => navigate(`/detect/features?palmId=${palm.id}`)} style={solidSmBtn}>
//                      + Add Check
//                   </button>
//                   {/* <button onClick={() => navigate('/detect/features')} style={solidSmBtn}>
//                     + Add Check
//                   </button> */}
//                 </div>

//               </div>
//             );
//           })}
//         </div>
//       )}

//       {/* FULL HISTORY VIEW */}
//       {view === 'all' && (
//         <div>
//           {allPalms.length === 0 && (
//             <p style={{ textAlign:'center', color:'#0F6E56', fontSize:'13px', padding:'2rem' }}>No history found</p>
//           )}

//           {allPalms.map((palm: any, i: number) => {
//             const checks: any[] = palm.Statues || palm.statues || palm.histories || [];
//             const palmId = palm.Palm_id ?? palm.id ?? palm.palmId ?? i + 1;

//             return (
//               <div key={palmId} style={{ ...card, marginBottom:'14px' }}>

//                 {/* Group header */}
//                 <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'12px' }}>
//                   <div style={avatarEl}>🌴</div>
//                   <div style={{ flex:1 }}>
//                     <p style={{ margin:0, fontSize:'14px', fontWeight:500, color:'var(--color-text-primary)' }}>
//                       Palm <span style={{ fontFamily:'monospace', background:'#E1F5EE', color:'#085041', padding:'1px 6px', borderRadius:'4px', fontSize:'13px' }}>#{palmId}</span>
//                     </p>
//                     <p style={{ margin:'2px 0 0', fontSize:'11px', color:'#5DCAA5' }}>
//                       {checks.length} check{checks.length !== 1 ? 's' : ''} recorded
//                     </p>
//                   </div>
//                 </div>

//                 {/* Checks timeline */}
//                 {checks.length === 0 ? (
//                   <div style={{ padding:'10px 12px', background:'#E1F5EE', borderRadius:'8px', fontSize:'12px', color:'#085041', marginBottom:'12px' }}>
//                     No checks recorded yet for this palm
//                   </div>
//                 ) : (
//                   <div style={{ marginBottom:'12px' }}>
//                     {checks.map((item: any, j: number) => {
//                       const val = typeof item === 'string' ? item?.trim() : item?.status?.trim() ?? item?.Status?.trim() ?? '—';
//                       const ss  = statusStyle(val === '—' ? null : val);
//                       const isLast = j === checks.length - 1;
//                       return (
//                         <div key={j} style={{ display:'flex', gap:'10px', alignItems:'flex-start' }}>
//                           {/* Timeline dot + line */}
//                           <div style={{ display:'flex', flexDirection:'column', alignItems:'center', paddingTop:'3px' }}>
//                             <div style={{ width:'10px', height:'10px', borderRadius:'50%', background: isLast ? '#0F6E56' : '#9FE1CB', flexShrink:0 }} />
//                             {!isLast && <div style={{ width:'1px', height:'28px', background:'#9FE1CB' }} />}
//                           </div>
//                           {/* Check content */}
//                           <div style={{ flex:1, paddingBottom: isLast ? 0 : '8px' }}>
//                             <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
//                               <span style={{ fontSize:'11px', color:'#085041', fontWeight:500 }}>Check {j+1}</span>
//                               {isLast && <span style={{ fontSize:'10px', background:'#E1F5EE', color:'#0F6E56', padding:'1px 6px', borderRadius:'10px' }}>latest</span>}
//                             </div>
//                             <span style={{ ...ss, display:'inline-block', fontSize:'12px', fontWeight:500, padding:'2px 10px', borderRadius:'20px', marginTop:'3px' }}>
//                               {val}
//                             </span>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}

//                 {/* Divider */}
//                 <div style={{ height:'0.5px', background:'#9FE1CB', marginBottom:'10px' }} />

//                 {/* Action */}
//                 // ❌ القديم (السطر 179)

// // ✅ الجديد - نضيف palmId
//               <button onClick={() => navigate(`/detect/features?palmId=${palmId}`)} style={outlineBtn}>
//   + Add new check for Palm #{palmId}
//                     </button>

//               </div>
//             );
//           })}
//         </div>
//       )}

//     </div>
//   );
// };

// const primaryBtn: React.CSSProperties = {
//   padding:'8px 16px', background:'#0F6E56', color:'white',
//   border:'none', borderRadius:'8px', cursor:'pointer',
//   fontSize:'13px', fontWeight:500,
// };

// const outlineBtn: React.CSSProperties = {
//   flex:1, padding:'8px 12px', background:'transparent',
//   color:'#085041', border:'0.5px solid #5DCAA5',
//   borderRadius:'8px', cursor:'pointer', fontSize:'12px',
//   fontWeight:500, textAlign:'left' as const,
// };

// const solidSmBtn: React.CSSProperties = {
//   padding:'8px 14px', background:'#0F6E56', color:'white',
//   border:'none', borderRadius:'8px', cursor:'pointer',
//   fontSize:'12px', fontWeight:500, whiteSpace:'nowrap' as const,
// };

// const card: React.CSSProperties = {
//   padding:'14px', marginBottom:'10px',
//   border:'0.5px solid #9FE1CB', borderRadius:'12px',
//   background:'var(--color-background-primary)',
//   width:'100%', boxSizing:'border-box' as const,
// };

// const avatarEl: React.CSSProperties = {
//   width:'36px', height:'36px', borderRadius:'50%',
//   background:'#E1F5EE', display:'flex', alignItems:'center',
//   justifyContent:'center', fontSize:'16px', flexShrink:0,
// };

// export default PalmsPage;

///

// import { useState, useEffect } from 'react';
// import { useLocation } from 'wouter';
// import { getLastPalms, getAllPalms } from '../lib/authAndBusinessService';

// const PalmsPage = () => {
//   const [view, setView] = useState<'home' | 'last' | 'all'>('home');
//   const [lastPalms, setLastPalms] = useState<any[]>([]);
//   const [allPalms, setAllPalms] = useState<any[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [, navigate] = useLocation();

//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       try {
//         const data = await getLastPalms();
//         setLastPalms(Array.isArray(data) ? data : []);
//       } catch (err) {
//         console.error("Error fetching palms:", err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, []);

//   const handleShowLast = () => setView('last');

//   const handleShowAll = async () => {
//     setLoading(true);
//     try {
//       const data = await getAllPalms();
//       setAllPalms(Array.isArray(data) ? data : []);
//       setView('all');
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) return <div style={{ padding: '2rem' }}>جاري التحميل...</div>;

//   return (
//     <div style={{ direction: 'rtl', padding: '1rem' }}>
//       {view === 'home' && (
//         <>
//           <h2>الرئيسية</h2>
//           <button onClick={() => navigate('/detect/image')}>+ نخلة جديدة</button>
//           <button onClick={handleShowLast}>سجل النخيل</button>
//         </>
//       )}

//       {view === 'last' && (
//         <>
//           <button onClick={() => setView('home')}>← رجوع</button>
//           <h2>سجل النخيل</h2>
//           {lastPalms.map((palm: any, index: number) => (
//             <div key={palm.id || index} style={cardStyle}>
//               {/* نستخدم || للاحتياط في حال كان الاسم بحرف كبير أو صغير */}
//               <p>نخلة #{palm.id}</p>
//               <p>الحالة: {palm.status || palm.Status}</p>
//               <button onClick={handleShowAll}>عرض كل الفحوصات</button>
//             </div>
//           ))}
//         </>
//       )}

//       {view === 'all' && (
//         <>
//           <button onClick={() => setView('last')}>← رجوع</button>
//           <h2>تفاصيل الفحوصات</h2>
//           {allPalms.map((palm: any, index: number) => (
//             <div key={palm.palm_id || palm.Palm_id || index} style={cardStyle}>
//               <h3>نخلة #{palm.palm_id || palm.Palm_id}</h3>
//               {/* التحقق من المصفوفة Statues أو statues */}
//               {(palm.statues || palm.Statues || []).map((status: string, i: number) => (
//                 <p key={i}>فحص {i + 1}: {status}</p>
//               ))}
//             </div>
//           ))}
//         </>
//       )}
//     </div>
//   );
// };

// const cardStyle = { padding: '15px', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '8px' };

// /*export default PalmsPage;

// import { useState, useEffect } from 'react';
// import { useLocation } from 'wouter';
// import { getLastPalms, getAllPalms } from '../lib/authAndBusinessService';

// const PalmsPage = () => {
//   const [view, setView] = useState<'home' | 'last' | 'all'>('home');
//   const [lastPalms, setLastPalms] = useState<any[]>([]); // بيانات lastUserPalm
//   const [allPalms, setAllPalms] = useState<any[]>([]);   // بيانات UserPlams
//   const [loading, setLoading] = useState(false);
//   const [, navigate] = useLocation();

//   // جلب البيانات الأساسية عند الدخول (آخر حالة لكل نخلة)
//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       try {
//         const data = await getLastPalms();
//         setLastPalms(data);
//       } catch (err) {
//         console.error("Error fetching palms:", err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, []);

//   const handleShowLast = async () => {
//     setView('last');
//   };

//   const handleShowAll = async () => {
//     setLoading(true);
//     try {
//       const data = await getAllPalms();
//       setAllPalms(data);
//       setView('all');
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) return <div style={{ padding: '2rem' }}>جاري التحميل...</div>;

//   return (
//     <div style={{ direction: 'rtl', padding: '1rem' }}>
      
//       {/* 1. الشاشة الرئيسية */}
//       {view === 'home' && (
//         <>
//           <h2>الرئيسية</h2>
//           <button onClick={() => navigate('/detect/image')}>+ نخلة جديدة</button>
//           <button onClick={handleShowLast}>سجل النخيل</button>
//         </>
//       )}

//       {/* 2. سجل النخيل (آخر حالة) */}
//       {view === 'last' && (
//         <>
//           <button onClick={() => setView('home')}>← رجوع</button>
//           <h2>سجل النخيل</h2>
//           {lastPalms.map((palm: any) => (
//             <div key={palm.id} style={cardStyle}>
//               <p>نخلة #{palm.id}</p>
//               <p>الحالة: {palm.status}</p>
//               <button onClick={handleShowAll}>عرض كل الفحوصات</button>
//             </div>
//           ))}
//         </>
//       )}

//       {/* 3. كل الفحوصات (التاريخ الكامل لكل نخلة) */}
//       {view === 'all' && (
//         <>
//           <button onClick={() => setView('last')}>← رجوع</button>
//           <h2>تفاصيل الفحوصات</h2>
//           {allPalms.map((palm: any) => (
//             <div key={palm.palm_id} style={cardStyle}>
//               <h3>نخلة #{palm.palm_id}</h3>
//               {palm.statues.map((status: string, index: number) => (
//                 <p key={index}>فحص {index + 1}: {status}</p>
//               ))}
//             </div>
//           ))}
//         </>
//       )}
//     </div>
//   );
// };

// const cardStyle = { padding: '15px', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '8px' };

// export default PalmsPage;