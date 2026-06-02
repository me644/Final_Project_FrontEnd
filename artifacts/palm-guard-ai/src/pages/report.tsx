import { useEffect, useRef, useState } from 'react';
import { getEmbedReport } from '../lib/authAndBusinessService';
import * as pbi from 'powerbi-client';

export default function ReportPage() {
  const reportRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getEmbedReport();
        
        const powerbi = new pbi.service.Service(
          pbi.factories.hpmFactory,
          pbi.factories.wpmpFactory,
          pbi.factories.routerFactory
        );

        const config = {
          type: 'report',
          id: data.reportId,
          embedUrl: data.embedUrl,
          accessToken: data.token,
          tokenType: pbi.models.TokenType.Embed,
        };

        if (reportRef.current) {
          powerbi.embed(reportRef.current, config);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div style={{ padding: '1rem', height: 'calc(100vh - 80px)' }}>
      {loading && <p>Loading...</p>}
      <div ref={reportRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}